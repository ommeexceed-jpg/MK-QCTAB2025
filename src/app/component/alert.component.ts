
import { Injectable } from '@angular/core';
import { AlertController } from '@ionic/angular/standalone'; 
import { LoadingComponent } from '../component/loading.component';

@Injectable({
  providedIn: 'root'
})

export class AlertComponent {
    
  constructor(private alertController: AlertController
    ,private loading:LoadingComponent) {}

  async presentNetworkError(msg:string) {
    this.loading.dismiss();
    const alert = await this.alertController.create({
      header: 'ผิดพลาด',
      subHeader: 'กรุณาตรวจสอบการเชื่อมต่อ Internet',
      message: msg,
      buttons: ['ตกลง'], 
    }); 
    await alert.present();
  }

  async presentApiError(msg:string) {
    this.loading.dismiss();
    const alert = await this.alertController.create({
      header: 'ผิดพลาด',
      subHeader: 'Internal Server Error',
      message: msg,
      buttons: ['ตกลง'],
    }); 
    await alert.present();
  }

  async presentMsgWarn(msg:string) {
    this.loading.dismiss();
    const alert = await this.alertController.create({
      header: ' แจ้งเตือน',
      subHeader: '',
      message: msg,
      buttons: ['ตกลง'], 
    }); 
    await alert.present();
  }

  async presentConfirmUndoImage(_callback:any) {
    this.loading.dismiss();
    const alert = await this.alertController.create({
      header: 'ยืนยัน',
      message: 'คุณการต้องเลือกรูปเดิมหรือไม่ ?',
      buttons: [
        {
          text: 'ยกเลิก',
          role: 'cancel', // Assign a role for easier identification
          handler: () => {            
            _callback('cancel');
          }
        },
        {
          text: 'ยืนยัน',
          handler: () => {
            _callback('confirm');
          }
        }
      ]
    }); 
    await alert.present();
  }

  async presentConfirmDeleteAlert(_callback:any) {
    this.loading.dismiss();
    const alert = await this.alertController.create({
      header: 'ยืนยัน',
      message: 'คุณต้องการลบข้อมูล ?',
      buttons: [
        {
          text: 'ยกเลิก',
          role: 'cancel', // Assign a role for easier identification
          handler: () => {            
            _callback('cancel');
          }
        },
        {
          text: 'ยืนยัน',
          handler: () => {
            _callback('confirm');
          }
        }
      ]
    }); 
    await alert.present();
  }

  async presentConfirmBackDefectAlert(_callback:any) {
    this.loading.dismiss();
    const alert = await this.alertController.create({
      header: 'ยืนยัน',
      message: 'คุณต้องการกลับหน้าผัง ?',
      buttons: [
        {
          text: 'ยกเลิก',
          role: 'cancel', // Assign a role for easier identification
          handler: () => {            
            _callback('cancel');
          }
        },
        {
          text: 'ยืนยัน',
          handler: () => {
            _callback('confirm');
          }
        }
      ]
    }); 
    await alert.present();
  }

  async presentConfirmPushAlert(_callback:any) {
    this.loading.dismiss();
    const alert = await this.alertController.create({
      header: 'ยืนยัน',
      message: 'คุณต้องการส่งข้อมูลงานตรวจ ?',
      buttons: [
        {
          text: 'ยกเลิก',
          role: 'cancel', // Assign a role for easier identification
          handler: () => {            
            _callback('cancel');
          }
        },
        {
          text: 'ยืนยัน',
          handler: () => {
            _callback('confirm');
          }
        }
      ]
    }); 
    await alert.present();
  }

  async presentLogoutAlert(_callback:any) {
    this.loading.dismiss();
    const alert = await this.alertController.create({
      header: 'ยืนยัน',
      message: 'คุณต้องออกจากระบบ ?',
      buttons: [
        {
          text: 'ยกเลิก',
          role: 'cancel', // Assign a role for easier identification
          handler: () => {            
            _callback('cancel');
          }
        },
        {
          text: 'ยืนยัน',
          handler: () => {
            _callback('confirm');
          }
        }
      ]
    }); 
    await alert.present();
  }
}

 