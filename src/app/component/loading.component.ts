
import { Injectable,Component  } from '@angular/core';
import { LoadingController  } from '@ionic/angular/standalone'; 


@Injectable({
    providedIn: 'root'
})
 
export class LoadingComponent {
  loading:any
  constructor(private loadingCtrl: LoadingController) {}
  
  async show() {
    this.loading = await this.loadingCtrl.create({
      message: 'กรุณารอสักครู่..', 
      spinner:"circles"
    });
    this.loading.present();
  }
  async showSaving() {
    this.loading = await this.loadingCtrl.create({
      message: 'กำลังดาวน์โหลด..', 
      spinner:"circles"
    });
    this.loading.present();
  }
  async dismiss(){
    if(this.loading != undefined)
    this.loading.dismiss();
  } 
}