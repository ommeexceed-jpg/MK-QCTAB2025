import { Component,OnInit } from '@angular/core';
import { StringUtil } from '../utils/string.util';
import { DatabaseService } from '../services/database.service'; 
import { CommonModule } from '@angular/common'; 
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router'; 
import { IonCheckbox, IonImg } from '@ionic/angular/standalone';
import { AlertComponent } from '../component/alert.component';
import { LoadingComponent } from '../component/loading.component';
import { FileUtil } from '../utils/file.util';
import { ApiAuditService } from '../services/api.audit';

@Component({
  selector: 'app-dash',
  templateUrl: 'dash.page.html',
  styleUrls: ['dash.page.scss'],
  imports: [IonicModule,IonImg,IonCheckbox,CommonModule,FormsModule],
})
export class DashPage implements OnInit  {
  dash:any={};
  docs:any=[];
  audits:any=[];
  images:any=[];
  userProfile:any={}
  
  constructor(private stringUtil:StringUtil
    ,private fileUtil: FileUtil
    ,private database: DatabaseService
    ,private router: Router
    ,private alert: AlertComponent 
    ,private loading:LoadingComponent
    ,private apiAudit: ApiAuditService
    ) {}
  
  ionViewWillEnter() { 
    this.stringUtil.clearSessionStorage('planSelected');
    this.getDash();
  }

  async ngOnInit() {    
    this.stringUtil.clearSessionStorage('planSelected');
    this.userProfile = this.stringUtil.getUserProfile();  
    this.getDash();
  }
  
  async getDash(){
    this.docs = await this.database.getPjDocHeader(this.userProfile.user_code); 
    this.audits = await this.database.getQcAuditHeader(this.userProfile.user_code);
    this.loading.dismiss();
  }
 
  async gone(goto:any, selObj:any){
    if(goto=='pjlist'){
      this.router.navigate(['/pjlist']);
    } 
    else if(goto=='audit'){
      this.router.navigate(['/defect'], {queryParams:{request_dt_id:selObj.request_dt_id, q_num:selObj.q_num ,unit_id:selObj.unit_id} });
    }
    else if(goto=='specialimage'){
      this.router.navigate(['/specialimage'], {queryParams:{request_dt_id:selObj.request_dt_id, q_num:selObj.q_num ,unit_id:selObj.unit_id} });
    }
  }

  async delDoc() { 

  }

  async sendDoc() { 
    
  }

  async delAudit() {  

    var arrSel:any =[];
    var arrUnlockSel:any =[];
    
    for (var i = 0; i < this.audits.length; i++) {
      if(this.audits[i].is_sel){
        arrSel.push(this.audits[i].req_audit_id); //end push
        arrUnlockSel.push(this.audits[i].request_dt_id); //end push
      } //end if
    }//end for

    if(arrSel.length>0){
      var that = this; 
      this.alert.presentConfirmDeleteAlert(async function(event:string){
        if(event=="confirm"){
          that.loading.show();
          const result = await that.database.getQcAuditDetilImage(arrSel);
          if(result!=undefined && result.length>0){
            for(const item of result){
              that.fileUtil.deleteImage("audit/"+item.dfd_image_url);
            }
          }
          await that.database.deleteAuditById(arrSel);
          await that.loading.dismiss(); 

          await that.apiAudit.unlockDownload(that.userProfile.user_code,arrUnlockSel);
          that.getDash();
        } 
        else{
          that.loading.dismiss();
        }
      }); 
    }
    else{
      this.alert.presentMsgWarn("กรุณาเลือกแปลนที่ต้องการทำรายการ");
    }
  }

  async delAuditByID(req_audit_id:any) {  

    var arrSel:any =[];  
    arrSel.push(req_audit_id);  
   
    var that = this; 
    const result = await that.database.getQcAuditDetilImage(arrSel);
    if(result!=undefined && result.length>0){
      for(const item of result){
        that.fileUtil.deleteImage("audit/"+item.dfd_image_url);
      }
    }
    await that.database.deleteAuditById(arrSel);   
   
  }

  async sendAudit() {  
    var arrSel:any =[];
    for (var item of this.audits) {
      if(item.is_sel){
        arrSel.push({
          req_audit_id : item.req_audit_id,
          request_dt_id:item.request_dt_id,
          unit_id:item.unit_id,
          unit_code:item.unit_code,
          total_check_score:item.total_check_score,
          function_result:item.function_result,
          function_desc:item.function_desc,
          fn_revision_id:item.fn_revision_id,
          version_key_id:item.version_key_id,
          checked_by:item.checked_by,
          checked_sign_desc:item.checked_sign_desc,
          checked_sign_image:item.checked_sign_image,
          checked_sign_url:item.checked_sign_url
        }); //end push
      } //end if
    }//end for

    if(arrSel.length<=0){
      this.alert.presentMsgWarn("กรุณาเลือกแปลนที่ต้องการทำรายการ");
    }
    else{ 
      var that = this; 
      this.alert.presentConfirmPushAlert(async function(event:string){
        if(event=="confirm"){   
         
          await arrSel.reduce((promiseChain: Promise<any>, item:any) => {
              return promiseChain.then(() => new Promise((resolve) => {  
                that.controlSendAudit(item, resolve);  
              }));
          }, Promise.resolve());   
          that.getDash();  
        } 
      }); 
          
    }//end if
  }


  async controlSendAudit(item:{
          req_audit_id : any,
          request_dt_id: any,
          unit_id: any,
          unit_code: any,
          total_check_score: any,
          function_result: any,
          function_desc: any,
          fn_revision_id: any,
          version_key_id: any,
          checked_by: any,
          checked_sign_desc: any,
          checked_sign_image: any
          checked_sign_url: any
        }, _callback:any  ){

    var DFH = [];
    var DFS = [];
    var DFD_IMG = [];
    var SIGN_IMG = [];
    var DFD = [];
    var FNDT: any=[] ;
    var FNsDT:any = [];
    var FNsTT:any = [];
    var guid = this.stringUtil.getUniqueId(4);

    const iCountImage = await this.database.checkImpSel(item.request_dt_id);

    if(iCountImage !=undefined && iCountImage.length != 0 && iCountImage[0].icount == 0){ 
      this.alert.presentMsgWarn(item.unit_code+"ยังไม่ได้เลือกรูปสำคัญ"); 
    }
    else{
      this.loading.show();
      const resDFS = await this.database.getAuditSecondByID(item.request_dt_id, this.userProfile.user_code);
      const resDFD = await this.database.getAuditDetailByID(item.request_dt_id, this.userProfile.user_code);  

       // update to server //
      DFH.push({
        req_audit_id: item.req_audit_id,
        request_dt_id: item.request_dt_id,
        unit_id :  item.unit_id,
        scoreAmount: item.total_check_score,
        fn_revision_id:item.fn_revision_id,
        function_result:item.function_result,
        function_desc:item.function_desc,
        version_key_id:item.version_key_id,
        checked_by:item.checked_by,
        checked_sign_desc:item.checked_sign_desc
      });

      SIGN_IMG.push({
        guid:guid,
        request_dt_id: item.request_dt_id,
        unit_id :  item.unit_id,
        unit_code : item.unit_code,
        checked_sign_image:item.checked_sign_image,
        checked_sign_url: item.checked_sign_url
      });

      for (let dfs of resDFS) {
          DFS.push({
            req_dfs_id: dfs.req_dfs_id,
            ad_second_id: dfs.ad_second_id,
            request_dt_id:dfs.request_dt_id,
            defect_second_id: dfs.defect_second_id,
            check_status: dfs.check_status
        });  
      } 

      for (let dfd of resDFD) {
        DFD.push({
          req_dfd_id: dfd.req_dfd_id,
          ad_detail_id: dfd.ad_detail_id,
          request_dt_id:dfd.request_dt_id,
          defect_main_id:dfd.defect_main_id,
          defect_second_id: dfd.defect_second_id,
          defect_detail_id: dfd.defect_detail_id,
          qn_point_id: dfd.qn_point_id,
          plan_id: dfd.plan_id,
          location_id: dfd.location_id,
          important_img: dfd.important_img,
          x: dfd.x,
          y: dfd.y,
          pin_status: dfd.pin_status,
          pin_num: dfd.pin_num,
          defect_desc: dfd.defect_desc,
          version_key_id:dfd.version_key_id
        }); //end push

        if(dfd.upd_img==1){
          DFD_IMG.push({
            guid:guid,
            pin_num:dfd.pin_num,
            unit_code: item.unit_code,
            req_dfd_id: dfd.req_dfd_id,
            unit_id: dfd.unit_id,
            request_dt_id:dfd.request_dt_id,
            dfd_image_path:dfd.dfd_image_path,
            dfd_image_url:dfd.dfd_image_url
          }); //end push
        } //enf upd_img
      }//end for

      //console.log("DFH: ",JSON.stringify(DFH));
      //console.log("SIGN_IMG: ", JSON.stringify(SIGN_IMG));
      //console.log("DFS: ", JSON.stringify(DFS));
      //console.log("DFD: ", JSON.stringify(DFD));
      //console.log("DFD_IMG: ",  JSON.stringify(DFD_IMG));

      var that = this;

      //send sign image
      await SIGN_IMG.reduce((promiseChain: Promise<any>, item:any) => {
        return promiseChain.then(() => new Promise((resolve) => {  
          that.sendSignImage(item, resolve);  
        }));
      }, Promise.resolve());  
 
      //send dfd image
      await DFD_IMG.reduce((promiseChain: Promise<any>, item:any) => {
        return promiseChain.then(() => new Promise((resolve) => {  
          that.sendDfdImage(item, resolve);  
        }));
      }, Promise.resolve());  
 
      //save qc audit
      const response = await this.apiAudit.saveQcAudit(DFH,DFS,DFD,FNDT,FNsDT,FNsTT,'',guid,this.userProfile.user_code);

      if(response!=undefined){ 
        if(response.success=='true'){
          await this.delAuditByID(item.req_audit_id);
          _callback()
        }  
      }//end else 
    }
  }
 
  async sendDfdImage (item:any ,_callback:any){  
    if(!this.stringUtil.isEmpty(item.dfd_image_url)){   
      const imgBlob = await this.fileUtil.readImage("audit/"+item.dfd_image_url);   
      //console.log("..............................");
      //console.log(item.pin_num , imgBlob);

      if(imgBlob!=undefined){ 
        await this.apiAudit.uploadDfdImg(item); 
        _callback(); 
      }
      else{   
        this.alert.presentMsgWarn(item.unit_code+" หมุดที่ "+item.pin_num + " : ไฟล์รูปไม่สมบรูณ์ โปรดถ่ายใหม่"); 
      }
    }
    else{   
      this.alert.presentMsgWarn(item.unit_code+" หมุดที่ "+item.pin_num + " :  ยังไม่ได้ถ่ายรูป");       
    } 
  } // //end sendDfdImage

  async sendSignImage(item:any, _callback:any){ 
    if(!this.stringUtil.isEmpty(item.checked_sign_url)){   
      const imgBlob = await this.fileUtil.readImage(item.checked_sign_url);
      if(imgBlob!=undefined){
        await this.apiAudit.uploadSignImg(item);
        _callback(); 
      }
      else{ 
        this.alert.presentMsgWarn(item.unit_code+"ไฟล์ภาพการเซนชื่อไม่สมบรณ์ กรุณาเซนชื่อใหม่"); 
      }
    }
    else{ 
      this.alert.presentMsgWarn(item.unit_code+"ยังไม่ได้เซนชื่อ"); 
    }
  }
   
  async logout(){
     
    var that = this; 
    this.alert.presentLogoutAlert(async function(event:string){
      if(event=="confirm"){    
          await that.database.delUser(that.userProfile.user_id)
          await that.database.delUserProject(that.userProfile.user_id);
          await that.database.delProject(); 
          sessionStorage.setItem('userProfile', ''); 

          that.router.navigate(['/login'], { replaceUrl: true });
      } 
    }); 
 
  }
} 