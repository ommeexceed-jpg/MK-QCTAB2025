import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IonHeader, IonToolbar, IonTitle, IonContent } from '@ionic/angular/standalone';
import { DatabaseService } from '../services/database.service';
import { ApiMasterService } from '../services/api.master.service'; 
import { AlertComponent } from '../component/alert.component';
 
@Component({
  selector: 'app-init',
  standalone: true, 
  templateUrl: 'init.page.html',
  styleUrls: ['init.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent],
})

export class InitPage implements OnInit { 
  //100% = 629 point: xtotal
  progress = {txt:'ตรวจสอบข้อมูลพื้นฐาน',point: "0%",xTotal: 0};
  xRatio = 6.29;
  point = 0;

  defectGroup=[
     {defect_work:"C",defect_type:"C"}
    ,{defect_work:"C",defect_type:"S"}
    ,{defect_work:"D",defect_type:"C"}
    ,{defect_work:"D",defect_type:"S"}
    ,{defect_work:"Q",defect_type:"C"}
    ,{defect_work:"Q",defect_type:"S"}
    ,{defect_work:"F",defect_type:"A"}
    ,{defect_work:"J",defect_type:"S"}
    ,{defect_work:"J",defect_type:"C"}  
  ];
  
  constructor(
    private apiMaster: ApiMasterService,
    private database: DatabaseService,
    private alertComponent: AlertComponent,
    private router: Router
  ) { } 
 
  lastestAppVersion = 0;
  async ngOnInit() {
     try { 

        await this.initDatabase();  
        const localVeriosn = await this.getLocalDataVersion();   
        const serverVersion = await this.getServerDataVersion(); 

        if(serverVersion.data[0].version_runing != undefined){
          this.lastestAppVersion = serverVersion.data[0].version_runing;
          await this.installMasterData(localVeriosn);  
          //console.log ("*****************************************************");
          //console.log (" ---------   complete sinstallMasterData  ----------");
          //console.log ("*****************************************************");
          this.goLogin();
        }
        else{
          this.alertComponent.presentNetworkError("ไม่สามาถติดตั้งข้อมูลล่าสุดได้ โปรดตรวจสอบการเชื่อมต่อ internet");
        }
         
      } catch(err) {
         throw err;
      }
  }
 
  goLogin(){
    this.router.navigate(['/login'], { replaceUrl: true });
  }

  async initDatabase() {
    //console.log(">> Start initDatabase");
    //fortest
    // await this.database.dropSchema(); 
    await this.database.createSchema();

    //console.log(">> End initDatabase");
  }

  async getLocalDataVersion() {
    //console.log(">> Start GetLocalDataVersion ");
    const result = await this.database.getAppVersion();  
    //console.log(">> End GetLocalDataVersion "); 
    return result().pop()?.version_id;
  }

  async getServerDataVersion() { 
    //console.log(">> Start GetServerDataVersion ");
    const result = await this.apiMaster.invokeAppDataVersion();
    //console.log(">> End GetServerDataVersion ") 
    return result;
  }

  async installMasterData(localVersion:any){
    var isSync =false;
    if(localVersion == undefined || localVersion==""){
      isSync =true;
    }
    else if(this.lastestAppVersion !== localVersion){
      isSync =true;
    }  
    
    if(isSync){
      // clean // 
      await this.database.cleanDataMaster(); 
      // location //
      this.progress.txt = "ติดตั้งข้อมูล Location"
      this.updateProgress();
      await this.installLocation();
      // Checklist //
      this.progress.txt = "ติดตั้งข้อมูล Checklist"
      this.updateProgress(); 
      await this.installQuestionare();  
      await this.installQuestionareDetail();   
      await this.syncQuestionareDefect(); 
      await this.syncQuestionarePoint(); 
      // defect // 
      this.progress.txt = "ติดตั้งข้อมูล Defect"
      this.updateProgress();       
      await this.syncDefect();   
      // version //
      this.progress.txt = "ข้อมูลล่าสุด Version("+this.lastestAppVersion+")"      
      await this.installAppVersion();  
      this.doneProgress();  
    }
    else{        
       this.progress.txt = "ข้อมูลล่าสุด Version("+this.lastestAppVersion+")."  
       this.doneProgress();
       this.goLogin();
    }
  } 
  async installAppVersion() {   
    //console.log(">>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> ");
    //console.log(">> installAppVersion version_id: "+this.lastestAppVersion);
    await this.database.delAppVersion();  
    await this.database.insertAppVersion(this.lastestAppVersion);    
  }

  async syncDefect(){ 
     
    await this.defectGroup.reduce((promiseChain: Promise<any>,item:{defect_work:any;defect_type:any}) => {
        return promiseChain.then(() => new Promise(async (resolve) => {  
              await this.installDefect(item.defect_work,item.defect_type,resolve);  
        }));
    }, Promise.resolve());  
  } 

  async installDefect(defect_work:string,defect_type:string,_callback:any) {  
 
    //console.log(">>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> ");
    //console.log(">> invokeDefectMaster defect_work: "+defect_work +" defect_type:" +defect_type);

    const defects = await this.apiMaster.invokeDefectMaster(defect_work, defect_type);  

    if(defects !== undefined && defects.data !== undefined && defects.data.length>0) { 
      //console.log(">> insertDefectMaster");
      await this.database.insertDefectMaster(defects.data);      
      this.point+=10;   
      this.updateProgress();     
      _callback();
    }
    else{
      _callback();
    }
  }

  async installLocation(){
    var isDone = false;
    //console.log(">>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> ");
    //console.log(">> invokeLocation");
    const locations = await this.apiMaster.invokeLocation();   

    if(locations !== undefined && locations.loc !== undefined && locations.loc.length>0) {  
      //console.log(">> insertLocationMaster");
      await this.database.insertLocationMaster(locations.loc);      
      this.point+=2;   
      this.updateProgress();     
      isDone = true;       
    }

    if(locations !== undefined && locations.dfl !== undefined && locations.dfl.length>0) { 
      //console.log(">> insertDefectLocationMaster"); 
      await this.database.insertDefectLocationMaster(locations.dfl);      
      this.point+=4;   
      this.updateProgress();     
      isDone = true;       
    }

    if(locations !== undefined && locations.qwork !== undefined && locations.qwork.length>0) { 
      //console.log(">> insertQWorkMaster"); 
      await this.database.insertQWorkMaster(locations.qwork);      
      this.point+=1;   
      this.updateProgress();     
      isDone = true;       
    }
    return isDone;
  }

  async installQuestionare(){
    var isDone = false;
    //console.log(">>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> ");
    //console.log(">> invokeQuestionare");
    const results = await this.apiMaster.invokeQuestionare();    

    if(results !== undefined && results.qn !== undefined && results.qn.length>0) {  
      //console.log(">> insertQuestionareMaster");
      await this.database.insertQuestionareMaster(results.qn);      
      this.point+=1;   
      this.updateProgress();     
      isDone = true;       
    }
    if(results !== undefined && results.qnv !== undefined && results.qnv.length>0) {  
      //console.log(">> insertQuestionareVersionMaster");
      await this.database.insertQuestionareVersionMaster(results.qnv);      
      this.point+=1;   
      this.updateProgress();     
      isDone = true;       
    }
    return isDone;
  }

  async installQuestionareDetail(){
    var isDone = false;
    //console.log(">>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> ");
    //console.log(">> invokeQuestionareDetail");
    const results = await this.apiMaster.invokeQuestionareDetail();    
    if(results !== undefined && results.data !== undefined && results.data.length>0) {  
      //console.log(">> insertQuestionareDetailMaster");
      await this.database.insertQuestionareDetailMaster(results.data);      
      this.point+=1;   
      this.updateProgress();     
      isDone = true;       
    }
    
    return isDone;
  }

  async syncQuestionareDefect(){ 
    
    const questionareVersions  = await this.database.getQuestionareVersion();  
    await questionareVersions.reduce((promiseChain: Promise<any>,item:{questionare_id:any;version_key_id:any}) => {
        return promiseChain.then(() => new Promise((resolve) => { 
            if(item.version_key_id!=undefined){
              this.installQuestionareDefect(item.version_key_id,resolve);
            }
        }));
    }, Promise.resolve());  
  } 

  async installQuestionareDefect(version_key_id:string,_callback:any){    
    //console.log(">>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> ");
    //console.log(">> invokeQuestionareDefect version_key_id: "+version_key_id);
    const results = await this.apiMaster.invokeQuestionareDefect(version_key_id);   
    
    if(results !== undefined && results.data !== undefined && results.data.length>0) {  
       //console.log(">> insertQuestionareDetailMaster");
       await this.bulkInsertQuestionareDefect(results.data, 0, _callback);   
    }
    else{
      _callback();
    } 
  }

  async bulkInsertQuestionareDefect(results:any,iAction:number,_callback:any){
    const maxRows = 4000;
    // console.log(results.length + " bulkInsertQuestionarePoint >>> ",iAction) 
    if(iAction < results.length){
      await this.database.insertQuestionareDefectMaster(results, iAction, maxRows);      
      this.point+=3;   
      this.updateProgress();  
      await this.bulkInsertQuestionareDefect(results, maxRows+iAction, _callback);
    }
    else{
      _callback();
    }
  }

  async syncQuestionarePoint(){     
    const questionareVersions  = await this.database.getQuestionareVersion();  
    await questionareVersions.reduce((promiseChain: Promise<any>,item:{questionare_id:any;version_key_id:any}) => {
        return promiseChain.then(() => new Promise((resolve) => { 
            if(item.version_key_id!=undefined){          
              this.installQuestionarePoint(item.questionare_id,item.version_key_id,resolve);
            }
        }));
    }, Promise.resolve());  
  }

  async installQuestionarePoint(questionare_id:string,version_key_id:string,_callback:any){    
    //console.log(">>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> ");
    //console.log(">> invokeQuestionarePoint questionare_id: "+questionare_id+" version_key_id: "+version_key_id);
    const results = await this.apiMaster.invokeQuestionarePoint(questionare_id,version_key_id);   
    
    if(results !== undefined && results.data !== undefined && results.data.length > 0 ) {  
       //console.log(">> insertQuestionarePointMaster");
       await this.bulkInsertQuestionarePoint(results.data, 0, _callback);  
    }
    else{
      _callback();
    } 
  } 

  async bulkInsertQuestionarePoint(results:any,iAction:number,_callback:any){
    const maxRows = 6000;
    // console.log(results.length + " bulkInsertQuestionarePoint >>> ",iAction ) 
    if(iAction < results.length){
      await this.database.insertQuestionarePointMaster(results, iAction, maxRows);      
      this.point+=4;   
      this.updateProgress();  
      await this.bulkInsertQuestionarePoint(results, maxRows+iAction, _callback);
    }
    else{
      _callback();
    }
  }

  updateProgress(){
    if(this.point <= 98){
      this.progress.point = this.point+"%";
      this.progress.xTotal = this.point*this.xRatio; 
    }
  } 
  doneProgress(){
      this.point=100;
      this.progress.point = this.point+"%";
      this.progress.xTotal = this.point*this.xRatio; 
  } 
}
