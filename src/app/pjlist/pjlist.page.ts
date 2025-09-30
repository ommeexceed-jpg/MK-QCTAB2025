import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonToolbar ,IonBackButton, IonCheckbox,IonInfiniteScroll, IonInfiniteScrollContent, InfiniteScrollCustomEvent } from '@ionic/angular/standalone';
import { IonicModule } from '@ionic/angular'; 
import { addIcons } from 'ionicons';
import { caretBack } from 'ionicons/icons'; 
import { ApiAuditService } from '../services/api.audit';
import { StringUtil } from '../utils/string.util';
import { FileUtil } from '../utils/file.util';
import { DatabaseService } from '../services/database.service';
import { AlertComponent } from '../component/alert.component';
import { environment } from 'src/environments/environment';
import { LoadingComponent } from '../component/loading.component';

@Component({
  selector: 'app-pjlist',
  templateUrl: './pjlist.page.html',
  styleUrls: ['./pjlist.page.scss'],
  standalone: true,
  imports: [IonContent, IonToolbar,IonicModule,IonBackButton,IonCheckbox, IonInfiniteScroll, IonInfiniteScrollContent, CommonModule, FormsModule]
})
export class PjlistPage implements OnInit {

  req:any={}; 
  userProfile:any={}

  constructor(private apiAudit: ApiAuditService
    ,private stringUtil:StringUtil
    ,private fileUtil:FileUtil
    ,private alertComponent:AlertComponent
    ,private database: DatabaseService
    ,private loading:LoadingComponent
  ) {
    addIcons({ caretBack });
  }

  async ngOnInit() {
    this.userProfile = this.stringUtil.getUserProfile();
    this.req.imgUrl = environment.modelUrl;
    this.getPjHead(); 
  }

  async getPjHead() {

    const response = await this.apiAudit.invokePjRequest(this.userProfile.user_code);    
    //fortest
    //const pjRequests = await this.apiAudit.invokePjRequest("pramot.h");  
    if(response != undefined && response.data != undefined &&response.data.length>0){
      this.req.req_h = response.data;
      this.getPjDetail(response.data[0])
    }
    else{
       this.req = {};
      this.alertComponent.presentMsgWarn("ไม่พบข้อมูล Request")
    }
  }

  async getPjDetail(req_hd:any){
    
    this.req.project_desc = req_hd.project_desc;
    this.req.request_unit = req_hd.request_unit;
    this.req.req_d ="";
    this.req.assign ="";
    this.req.checkItems=[];

    const response = await this.apiAudit.invokePjRequestDetail(req_hd,this.userProfile.user_code); 
    if(response != undefined && response.data != undefined &&response.data.length>0){
      //bind data //
      this.req.req_d  = response.data;
      this.req.assign = response.assign[0]; 
    }
    else{
      this.alertComponent.presentMsgWarn("ไม่พบข้อมูล Request")
    }   
  }

  async downloadDetail(){
    var listUnit = [];
    for(var i in this.req.checkItems) { 
      if(this.req.checkItems[i] == true) {
        listUnit.push(i);  
      }
    }
    if(listUnit.length>0){
        const guid = this.stringUtil.getUniqueId(4);

        const response = await this.apiAudit.loadPjRequestDetail(guid,listUnit,this.userProfile.user_code);

        if(response != undefined && response.m != undefined &&response.m.length>0){
          this.loading.showSaving();
          await this.savePjRequest(response);          
          this.loading.dismiss();

          await this.apiAudit.lockDownload(guid,this.userProfile.user_code);
          await this.database.updatelocalPlanImg();
          this.getPjHead();
        }
        else{
          this.alertComponent.presentMsgWarn("ไม่สามารถดาว์นโหลดรายการนี้ได้")
        }
    }
    else{
      this.alertComponent.presentMsgWarn('กรุณาเลือกรายการที่ต้องการดาว์นโหลด!'); 
    }
  }

  async savePjRequest(response:any){

    //--- model  ---//    
    await this.database.delModelPicture(response.m);
    await this.database.insertModelPictureMaster(response.m);
    
    await this.database.deleteAuditByUserCode(response.ah, this.userProfile.user_code);
    await this.database.insertAuditMaster(response.ah, this.userProfile.user_code);
    await this.database.insertAuditDFSMaster(response.ads, this.userProfile.user_code);
    await this.database.insertAuditDFDMaster(response.ad, this.userProfile.user_code);
    //console.log("************ End Install Audit Data *********");

    // load image data
    await this.syncModel(response.m); 
    await this.syncAudit(response.ad);
    //console.log("************ End Download Audit Image *********");
  }
  // model picture 
  async syncModel(models:any){  
      this.fileUtil.createDirectory("model");
      await models.reduce((promiseChain: Promise<any>, item:any) => {
          return promiseChain.then(() => new Promise((resolve) => { 
            this.downloadModelImage(item, resolve); 
          }));
      }, Promise.resolve());  
  }
  async downloadModelImage(model:any,_callback:any){
      const imgUrl = environment.modelUrl + model.model_img_url
      let fileName = "model/"+model.model_img_url;
      const result = await this.fileUtil.downloadImage(imgUrl,fileName);

      if(result){
        const localPath = await this.fileUtil.openImage(await this.fileUtil.getLocalImgDir("model") + model.model_img_url); 
        await this.database.updateModelPicturePath(1, localPath ,model.plan_id);
        _callback();
      }
      else{
        _callback();
      } 
  } 
  // audit detail image 
  async syncAudit(result:any){  
      this.fileUtil.createDirectory("audit");
      await result.reduce((promiseChain: Promise<any>, item:any) => {
          return promiseChain.then(() => new Promise((resolve) => { 
            this.downloadAuditImage(item, resolve); 
          }));
      }, Promise.resolve());  
  }
  async downloadAuditImage(auditDetail:any,_callback:any){
      const imgUrl = environment.imgUrl + auditDetail.dfd_image_url
      let fileName = "audit/"+auditDetail.dfd_image_url;

      const result = await this.fileUtil.downloadImage(imgUrl,fileName);
      //console.log("downloadAuditImage result :" ,result);
      if(result){
        const localPath = await this.fileUtil.openImage(await this.fileUtil.getLocalImgDir("audit") +""+ auditDetail.dfd_image_url); 
        //console.log("downloadAuditImage :localPath ",localPath);
        await this.database.updateAuditDFDImagePath(1,localPath,auditDetail.ad_detail_id,this.userProfile.user_code);
        _callback();
      }
      else{
        _callback();
      } 
  } 
  onIonInfinite(event: InfiniteScrollCustomEvent) { 
    setTimeout(() => {
      event.target.complete();
    }, 500);
  }
}
