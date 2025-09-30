import { Component, OnInit,OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { IonContent, IonHeader, IonTitle, IonToolbar, NavController,IonCheckbox, IonImg } from '@ionic/angular/standalone';
import { StringUtil } from '../utils/string.util';
import { DatabaseService } from '../services/database.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-specialimage',
  templateUrl: './specialimage.page.html',
  styleUrls: ['./specialimage.page.scss'],
  standalone: true,
  imports: [IonicModule,IonImg,IonCheckbox,IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule]
})
export class SpecialimagePage implements OnInit,OnDestroy {
  
  userProfile:any={}
  pageParam:any 
  images:any
  constructor(private route: ActivatedRoute
      ,private stringUtil:StringUtil
      ,private navCtrl: NavController    
      ,private database: DatabaseService) { }

  ngOnInit() {
    this.userProfile = this.stringUtil.getUserProfile();
    this.route.queryParams.subscribe(params => {
      this.pageParam = params;  
      this.loadImage();
    });
  }
  ngOnDestroy(){
    this.images=[];
  }

  async gone(){ 
    sessionStorage.setItem('backFromPage', 'specialImage');
    this.navCtrl.back();  
  }

  async loadImage(){
    this.images = await this.database.getSpecialImage(this.pageParam.request_dt_id, this.userProfile.user_code);
    //console.log("images" , JSON.stringify(this.images));
  }
  async save(){
    var arrSel =[];
      for (var i = 0; i < this.images.length; i++) {
        if(this.images[i].important_img){
          arrSel.push(this.images[i].req_dfd_id);  
        }  
      } 

      await this.database.clearSpecialImg(this.pageParam.request_dt_id, this.userProfile.user_code);
      if(arrSel.length>0){
        await this.database.updSpecialImg(arrSel);
      }
      if(this.images!=undefined && this.images.length>0){
        await this.database.updDefectDescMaster(this.images);
      } 
      this.gone();
  }

}
