import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, NavController } from '@ionic/angular/standalone';
 
import { ActivatedRoute } from '@angular/router';
import { DatabaseService } from '../services/database.service';
import { StringUtil } from '../utils/string.util';

import 'src/assets/literallycanvas/js/literallycanvas-core';
import 'src/assets/jscolor/jscolor' 
import { AlertComponent } from '../component/alert.component';
import { FileUtil } from '../utils/file.util';

declare const LC: any;

@Component({
  selector: 'app-pjsign',
  templateUrl: './pjsign.page.html',
  styleUrls: ['./pjsign.page.scss'],
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule]
})
export class PjsignPage implements OnInit {
  scoreColor:any=true
  scoreShow:any
  scoreWarn:any
  sign:any ={
    checked_by:"",
    checked_sign_desc:"",
    checked_sign_image:"",
  }
  userProfile:any={}
  pageParam:any      
  lc: any 
  constructor(private route: ActivatedRoute 
        ,private database: DatabaseService
        ,private stringUtil:StringUtil           
        ,private alert: AlertComponent 
        ,private fileUtil:FileUtil
        ,private cdr: ChangeDetectorRef 
        ,private navCtrl: NavController) { 

        }

  ngOnInit() {
    
    this.userProfile = this.stringUtil.getUserProfile();
    this.route.queryParams.subscribe(params => {
      this.pageParam = params;  

        if(this.pageParam != undefined && this.pageParam.request_dt_id != undefined){          

          this.scoreShow = this.pageParam.scoreShow;          
          if(!this.stringUtil.isEmpty(this.pageParam.scoreColor)){
            if(this.pageParam.scoreColor == "#ef473a"){
               this.scoreColor = false;
            }
          } 

          if(!this.stringUtil.isEmpty(this.pageParam.scoreWarn)){
            this.scoreWarn = "!";
          }
          else{
            this.scoreWarn = "";
          }
          
          this.sign.checked_by = this.pageParam.checked_by;          
          this.sign.checked_sign_desc = this.pageParam.checked_sign_desc;
          this.sign.checked_sign_image = this.pageParam.checked_sign_image;
          this.startSign();
        }
    });
  }
  async gone(page:any){
    if(page =='backComplete'){
      sessionStorage.setItem('backFromPage', 'pjsingCompleted'); 
      sessionStorage.setItem('sign', JSON.stringify(this.sign));  
      this.navCtrl.back();
    }
    else if(page =='back'){
      sessionStorage.setItem('backFromPage', 'pjsing');
      this.navCtrl.back(); 
    }
  }
  startSign(){
    var img = new Image();
    var that =  this;
    
    img.onload = function(){ 
      var backgroundShape = LC.createShape('Image', {x: 0, y: 0, scale:1 ,image: img});
      that.lc = LC.init(document.getElementById('paintTitle'),{backgroundShapes: [backgroundShape]}); //,imageSize: {width: img.width*sc, height: img.height*sc}}
      that.lc.setColor('secondary',  'rgba(0, 0, 0, 0)');
      that.lc.setColor('primary', '#000');

       that.cdr.detectChanges();
    }
     
    if(this.sign.checked_sign_image  != undefined && this.sign.checked_sign_image.length>0){
      img.src = this.sign.checked_sign_image
    }
    else{
      img.src = "assets/img/sign.jpg"
    }

  }
  async savePjSign(){
   const fullPath = await this.saveImg();
   if(fullPath!=""){
    const localPath = await this.fileUtil.openImage((await this.fileUtil.getLocalImgDir("sign")  +""+  fullPath.replace("sign/","")));       
    await this.database.upPjSign(this.pageParam.request_dt_id,this.userProfile.user_code, this.sign.checked_by, this.sign.checked_sign_desc , localPath, fullPath)        
    this.sign.checked_sign_image = localPath; 
    this.gone('backComplete');
   }
   else{     
      this.alert.presentMsgWarn("ไม่สามารถบันทึกลายเซนได้ กรุณาลองเซนนชื่อใหม่");
   }
  }
  async saveImg(){ 
    const signImg = (this.lc.getImage()).toDataURL();  
    this.fileUtil.createDirectory("sign");
    var fullPath = "sign/"+this.pageParam.request_dt_id+"/"+"sign.jpg"; 
     
    const isWrite = await this.fileUtil.writeImage(signImg.replace("data:image/png;base64,",""), fullPath);
     
    if(isWrite){ 
      return fullPath;
    }    
    else
      return "";
  }
  async delPjSign(){
    var that = this; 
    this.alert.presentConfirmDeleteAlert(async function(event:string){
      if(event=="confirm"){
        await that.database.delPjSign(that.pageParam.request_dt_id, that.userProfile.user_code);
        that.sign.checked_by = '';          
        that.sign.checked_sign_desc = ''; 
        that.sign.checked_sign_image='';
        that.lc.clear();
        that.startSign();
      }
    });
  }
}
