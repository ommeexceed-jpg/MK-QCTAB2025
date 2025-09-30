import { Component, OnInit, ChangeDetectorRef  } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, NavController,IonItem, IonSelect, IonSelectOption } from '@ionic/angular/standalone';
import { DatabaseService } from '../services/database.service';
import { StringUtil } from '../utils/string.util';
import { FileUtil } from '../utils/file.util';
import { AlertComponent } from '../component/alert.component';
import { ActivatedRoute, Router } from '@angular/router';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera' 

@Component({
  selector: 'app-defectuse',
  templateUrl: './defectuse.page.html',
  styleUrls: ['./defectuse.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule,IonItem, IonSelect, IonSelectOption]
})
export class DefectusePage implements OnInit {

  def:any = {
    visbleBar :'visibility: visible;',
    visbleDown :'visibility: hidden;',
    imgBeforeURI:'assets/img/camara.png',
    dfmSel:'',
    dfsSel:'',
    dfdSel:'',
    locationSel:'',
    statusSel:'',
    defectDesc:'' 
  }; 

  data:any ={};    // event on map pin

  pageParam:any  
  userProfile:any

  floor:any;
  pin_num:any;

  dfmList:any[]=[];
  dfsList:any[]=[];
  dfdList:any[]=[];
  locationList:any[]=[];
  statusList:any[]=[]; 
  isDel=false;
  originalImage:any;
  
  constructor( private route: ActivatedRoute 
    ,private database: DatabaseService
    ,private stringUtil:StringUtil  
    ,private alert:AlertComponent 
    ,private router: Router
    ,private navCtrl: NavController
    ,private cdr: ChangeDetectorRef
    ,private fileUtil:FileUtil
  ){ 
      this.userProfile = this.stringUtil.getUserProfile(); 
      this.route.queryParams.subscribe(params => {
        this.pageParam = params; 
        this.bindData();
      });  
   }
  
  ngOnInit() {  
    this.statusList = this.stringUtil.getPinStatus(this.userProfile.user_role); 
    sessionStorage.setItem('editImg', "");    
    sessionStorage.setItem('backFromPage', ""); 
    sessionStorage.setItem('marker', "");  
    sessionStorage.setItem('defectSelected', ""); 
  }
 
  destroy(): void {
    this.def = {};  
    this.data ={};  
    this.pageParam={};
    this.userProfile={};
    this.floor={};
    this.pin_num={};
    this.dfmList=[];
    this.dfsList=[];
    this.dfdList=[];
    this.locationList=[];
    this.statusList=[]; 
  }

  ionViewWillEnter() {   
    const backFromPage =  this.stringUtil.getBackFromPage();
    if(backFromPage == 'draw'){ 
      const editImg = this.stringUtil.getEditImage();       
      const editImgDesc = this.stringUtil.getEditDesc();
      sessionStorage.setItem('editImgDesc', '');


      if(editImg!=undefined  &&  editImg!=null && editImg.length>0){ 
        this.def.imgBeforeURI = editImg;
        sessionStorage.setItem('editImg', ""); 
      }   

      if(editImgDesc!=undefined && editImgDesc.dfmSel !=undefined){
        this.bindDefectEdit(editImgDesc);
      }

    }
  } 

  async gone(page:any,returnObj:any){ 
    if(page =='defect'){
      var that = this;
      this.alert.presentConfirmBackDefectAlert(async function (event: any) {
        if (event == 'confirm') {
          sessionStorage.setItem('backFromPage', 'defectuse'); 
          that.navCtrl.back();
          that.destroy();
        }
      }); 
    } 
    else if(page =='draw'){ 
      sessionStorage.setItem('editImgDesc',JSON.stringify(this.def));
      this.router.navigate(['/draw']);  
    }  
    else if(page =='completed'){
      sessionStorage.setItem('backFromPage', 'defectuseCompleted'); 
      sessionStorage.setItem('marker', JSON.stringify(returnObj));  
      
      this.navCtrl.back();
      this.destroy();
    } 
    else if(page =='deleted'){
      sessionStorage.setItem('backFromPage', 'defectuseDeleted');  
      
      this.navCtrl.back();
      this.destroy();
    }
  }

  async bindData()
  {
    this.getDefectMaster();  
      if(this.pageParam != undefined && this.pageParam.req_dfd_id != undefined){
        await this.bindDefect();
        this.isDel = true;
      } 
      else{
        await this.getLastPinNum();
        this.isDel = false;
      }
  }

  async getLastPinNum(){
    const maxPinNum = await this.database.getMaxPinNum(this.pageParam.request_dt_id ,this.userProfile.user_code);  
    if(maxPinNum == undefined || maxPinNum.length <=0){
          this.pin_num =1;
    }
    else{
      this.pin_num = maxPinNum[0].pin_num;        
    } 
  }
  clearSelectDfs(){ 
    this.dfsList = [];
    this.dfdList = [];
    this.locationList=[];

    this.def.dfsSel= "";
    this.def.dfdSel= ""; 
    this.def.locationSel= ""; 

    this.cdr.detectChanges();
  }
  clearSelectDfd(){ 
    this.dfdList = [];
    this.def.dfdSel= "";   
    this.cdr.detectChanges();
  }
  async getDefectMaster(){  
    this.floor   = this.pageParam.floor;
    this.pin_num = this.pageParam.pin_num;  
    this.clearSelectDfs();
    this.dfmList = await this.database.getDefectMain(this.pageParam.request_dt_id, this.userProfile.user_code); 
  }

  async getDefectSecond(){  
    this.clearSelectDfs();    
    if(!this.stringUtil.isEmpty(this.def.dfmSel)){
      this.dfsList = await this.database.getDefectSecond(this.def.dfmSel,this.pageParam.request_dt_id, this.userProfile.user_code)  
      this.locationList = await this.database.getLocation(this.def.dfmSel);
      this.cdr.detectChanges();
    } 
  }

  async getDefectDetail(){  
    await this.clearSelectDfd();  
    if(!this.stringUtil.isEmpty(this.def.dfsSel)){
      this.dfdList = await this.database.getDefectDetail(this.def.dfsSel,this.pageParam.request_dt_id, this.userProfile.user_code);
      this.cdr.detectChanges();
    }
  }
  
  async bindDefect(){
   
    const results = await this.database.getDefectServ(this.pageParam.req_dfd_id,this.userProfile.user_code);
    if(results != undefined && results.length>0){   

      if(!this.stringUtil.isEmpty(results[0].dfd_image_path)){ 
        this.def.imgBeforeURI = results[0].dfd_image_path;  
        this.def.dfd_image_url = results[0].dfd_image_url;
        this.originalImage = results[0].dfd_image_path;
      }  
      if(!this.stringUtil.isEmpty(results[0].defect_main_id)){
        this.def.dfmSel= results[0].defect_main_id.toString();
        await this.getDefectSecond(); 
      } 
      
      if(!this.stringUtil.isEmpty(results[0].defect_second_id)){ 
        this.def.dfsSel = results[0].defect_second_id.toString();
        await this.getDefectDetail();  
      }
      if(!this.stringUtil.isEmpty(results[0].defect_detail_id)){
        this.def.dfdSel = results[0].defect_detail_id.toString()
      }
      if(!this.stringUtil.isEmpty(results[0].location_id)){ 
        this.def.locationSel = results[0].location_id.toString();    
      }
      if(!this.stringUtil.isEmpty(results[0].defect_desc)){
        this.def.defectDesc= results[0].defect_desc; 
      } 
      if(!this.stringUtil.isEmpty(results[0].pin_status)){
        this.def.statusSel= results[0].pin_status.toString();  
      }  
      this.cdr.detectChanges();
    } // end bind 
  } 

   async bindDefectEdit(imgDesc:any){ 
 
    if(imgDesc != undefined){      
      if(!this.stringUtil.isEmpty(imgDesc.dfmSel)){
        this.def.dfmSel= imgDesc.dfmSel.toString(); 
        await this.getDefectSecond(); 
      } 
      
      if(!this.stringUtil.isEmpty(imgDesc.dfsSel)){ 
        this.def.dfsSel = imgDesc.dfsSel.toString(); 
        await this.getDefectDetail();  
      }
      if(!this.stringUtil.isEmpty(imgDesc.dfdSel)){  
        this.def.dfdSel = imgDesc.dfdSel.toString()
      }
      if(!this.stringUtil.isEmpty(imgDesc.locationSel)){   
        this.def.locationSel = imgDesc.locationSel.toString();    
      }
      if(!this.stringUtil.isEmpty(imgDesc.defectDesc)){ 
        this.def.defectDesc= imgDesc.defectDesc; 
      } 
      if(!this.stringUtil.isEmpty(imgDesc.statusSel)){ 
        this.def.statusSel= imgDesc.statusSel.toString();  
      } 
      this.cdr.detectChanges();
    } // end bind  
  } 
  
  async requestPhotoPermissions() {
    const result = await Camera.requestPermissions({ permissions: ['photos'] });
    if (result.photos === 'granted') {
      return true;
    } 
    return false;
  }

  async takePhoto(cameraSource:any){ 
    let  isAllow = true;
    const permissions = await Camera.checkPermissions(); 
    if (permissions.photos !== 'granted') { 
       isAllow = await this.requestPhotoPermissions();
    } 

    if(isAllow){  
      if(cameraSource===1)
        cameraSource = CameraSource.Camera
      else
        cameraSource = CameraSource.Photos

      let image = await Camera.getPhoto({
            quality: 100,
            resultType: CameraResultType.Base64, 
            allowEditing: false, 
            width: 1024,
            height: 768,
            presentationStyle: 'popover',
            saveToGallery: false,
            source: cameraSource
      });

      var photocanvas = document.createElement("canvas");
      var imageStamp = new Image()
      var that = this;
      const user_code = this.userProfile.user_code;
      const current_time = this.stringUtil.getNowDate();


      imageStamp.onload = function(){
        photocanvas.width = 1024;
        photocanvas.height = 768;
 
        var ctx = photocanvas.getContext("2d");
        ctx!.drawImage(imageStamp, 0, 0, 1024, 768);
        ctx!.font = 'italic 40pt Calibri';

        var dateString = user_code +": "+ current_time;
        ctx!.lineWidth=1;
        ctx!.fillStyle="#ffffff"; 
        ctx!.font="18px sans-serif";
        ctx!.fillText(dateString, 600, 740);
  
        that.def.imgBeforeURI = photocanvas.toDataURL("image/jpeg", 1.0);
        
        if(that.originalImage===""|| that.originalImage==undefined){
          that.originalImage = that.def.imgBeforeURI;
        }

        that.cdr.detectChanges();
      }
      
      imageStamp.src = "data:image/jpeg;base64," + image.base64String;

    } 
  }
  async editImage() { 
  
    if(this.def.imgBeforeURI == undefined || this.def.imgBeforeURI=="" || this.def.imgBeforeURI =="assets/img/camara.png"){
      sessionStorage.setItem('editImg',  "assets/img/paper.jpg");   
    }
    else{
      sessionStorage.setItem('editImg',  this.def.imgBeforeURI);   
    }
    sessionStorage.setItem('editImgDesc',JSON.stringify(this.def));

    this.gone("draw" ,undefined);    
  }//editImage
  undoPhoto() {
    if(this.originalImage!=undefined && this.originalImage !=""){
      var that = this;
      this.alert.presentConfirmUndoImage(async function(event:string){
          that.def.imgBeforeURI = that.originalImage;
          that.cdr.detectChanges();
      }); 
    }
  }//end undoPhoto 
  deletePhoto () { 
    var that = this;
    this.alert.presentConfirmDeleteAlert(async function(event:string){
        that.def.imgBeforeURI = 'assets/img/camara.png',
        that.cdr.detectChanges();
    });  
  }//deletePhoto

  async validate_save() { 
   var iSave1 = [];  
   var rtn =false;
   var msg="";
   //     สถานะ goodwork: defect_main_id + รูป + defect_second_id
   // หรือ สถานะ อื่นๆ :      defect_all  + รูป + location 
   /* defect  case */ 
   if(this.def.statusSel=="4"){

     if(this.stringUtil.isEmpty(this.def.dfmSel) || this.def.dfmSel=="0"){
       iSave1.push("ลักษณะงานหลัก");
     }
     if(this.stringUtil.isEmpty(this.def.dfsSel) || this.def.dfsSel=="0"){
       iSave1.push("ลักษณะงานรอง");
     }
   }
   else{  
    if(this.def.imgBeforeURI == "assets/img/camara.png") {
      iSave1.push("รูป Defect");
    }

    if(this.stringUtil.isEmpty(this.def.dfmSel) || this.def.dfmSel=="0"){
      iSave1.push("ลักษณะงานหลัก");
    }

    if(this.stringUtil.isEmpty(this.def.dfsSel) || this.def.dfsSel=="0"){
      iSave1.push("ลักษณะงานรอง");
    }

    if(this.stringUtil.isEmpty(this.def.dfdSel) || this.def.dfdSel=="0"){
      iSave1.push("ลักษณะการประเมิน");
    }

    if(this.stringUtil.isEmpty(this.def.locationSel) || this.def.locationSel=="0"){
      iSave1.push("พื้นที่");
    }

    if(this.stringUtil.isEmpty(this.def.statusSel) || this.def.statusSel=="0"){
      iSave1.push("สถานะ");
    }
   }

   if(iSave1.length >0){ 
      msg ="กรุณาป้อนข้อมูล " +iSave1.join(", "); 
   }

   if(msg.length>0){
    await this.alert.presentMsgWarn(msg);  
   }
   else{
    rtn = true;
   }

   return rtn;
  }; //end validate_save

  async save_img(fileName:any){
    this.fileUtil.createDirectory("audit");
    var fullPath = "audit/Resource/image/QCAUDIT/UNIT/"+this.pageParam.unit_id+"/"+fileName; 
    if(this.def.imgBeforeURI.toString().indexOf('Resource') < 0  && this.def.imgBeforeURI.toString().indexOf('assets') < 0){

      const isWrite = await this.fileUtil.writeImage(this.def.imgBeforeURI.replace("data:image/png;base64,",""), fullPath);

      if(isWrite)
        return fullPath;
      else
        return "";
    }
    else{
      return fullPath;
    } 
  }

  async save_def() { 
    //** check require field **//
    // 1. save image
    // 2. update path
    // 3. return page add pin //
    //** save img befor **//  
  
    var isVaildate =this.validate_save();

    if(await isVaildate){

      const req_dfd_id = await this.addDefectServ();   

      if(req_dfd_id!=undefined){
          const fullPath = await this.save_img(this.pageParam.request_dt_id+"_"+this.pageParam.plan_id+'_'+ this.pin_num+'_bf.jpg');
        
          if(!this.stringUtil.isEmpty(fullPath)){
            const localPath = await this.fileUtil.openImage((await this.fileUtil.getLocalImgDir("audit") +""+ fullPath.replace("audit/","")));  

            const marker ={
              req_dfd_id:req_dfd_id,
              pin_num:this.pin_num,
              lat:this.pageParam.lat,
              lng: this.pageParam.lng,
              pin_staus:this.def.statusSel
            }

            await this.database.updImgDef(req_dfd_id,fullPath.replace("audit/",""),localPath);
            this.gone('completed',marker);
          }
          else{
            await this.alert.presentMsgWarn("ไม่สามารถบันทึกรูปได้ กรุณาลองถ่ายรูปใหม่");
          }  
      }
    }
  } //end save_def 

  async addDefectServ(){   
  
    var qn_point_id  = 0; 
     if(this.pageParam != undefined && this.pageParam.req_dfd_id != undefined){  //edit mode 
      const resPoint = await this.database.getDefectDetailPoint(this.def.dfdSel,this.pageParam.request_dt_id,this.userProfile.user_code);

      if(resPoint==undefined || resPoint.length<=0){ 
        qn_point_id =0; 
      }  
      else{
        qn_point_id = resPoint[0].qn_point_id; 
      }
      await this.database.updPJReqAuditDFD(this.def, qn_point_id, this.pageParam.lat, this.pageParam.lng, this.pageParam.req_dfd_id); 

      return this.pageParam.req_dfd_id;
    }     
    else{ //add new  
        const resPoint = await this.database.getDefectDetailPoint(this.def.dfdSel, this.pageParam.request_dt_id, this.userProfile.user_code);  
        if(resPoint==undefined || resPoint.length<=0){ 
          qn_point_id =0; 
        }  
        else{
          qn_point_id = resPoint[0].qn_point_id; 
        }    
        const resAdd = await this.database.addPJReqAuditDFD(this.def, qn_point_id, this.pageParam.lat, this.pageParam.lng, this.userProfile.user_code, this.pageParam.request_dt_id, this.pageParam.plan_id, this.pin_num, this.pageParam.q_num);  
        if(resAdd!=undefined && resAdd.changes!=undefined && resAdd.changes.lastId!=undefined){
          return resAdd.changes.lastId;
        }
        else{
          await this.alert.presentMsgWarn("ไม่สามารถบันทึกได้ กรุณาลองรีสตาร์โปรแกรม");
          return undefined;
        }
      } //end add new 
  } 

  async del_def(){
    var that = this;
    this.alert.presentConfirmDeleteAlert(async function (event: any) {
      if (event == 'confirm') {
        if(that.pageParam.req_dfd_id  != undefined && that.pageParam.req_dfd_id >0){
          await that.database.delAuditDetail(that.pageParam.req_dfd_id);  
       
          if(that.def.dfd_image_url != undefined && that.def.dfd_image_url!=""){
             that.fileUtil.deleteImage("audit/"+that.def.dfd_image_url);             
          }            
        }
        that.gone("deleted",undefined);
      }
    });
  }
      
}
