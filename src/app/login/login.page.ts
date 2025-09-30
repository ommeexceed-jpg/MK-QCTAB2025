import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent } from '@ionic/angular/standalone'; 
import { ApiAuthenService } from '../services/api.authen.service';
import { AlertComponent } from '../component/alert.component';
import { DatabaseService } from '../services/database.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonContent, CommonModule, FormsModule]
})
export class LoginPage implements OnInit {
  user:any={}
  constructor(private apiAuthen: ApiAuthenService
    ,private alert:AlertComponent
    ,private database:DatabaseService
    ,private router: Router) { }

  async ngOnInit() {
     const userInfo = await this.database.getUser();
     if(userInfo !=undefined && userInfo.length >0 && userInfo[0].user_id != undefined){      
      this.setSession(userInfo[0]);
     }
  }

  validateInput(){
    var isVal = true;
    if(this.user.username == undefined || this.user.username.toString().trim().length ==0){
      this.alert.presentMsgWarn("กรุณาระบุชื่อผู้ใช้งาน")
      isVal = false;
    }
    else if(this.user.password == undefined || this.user.password.toString().trim().length ==0){
      this.alert.presentMsgWarn("กรุณาระบุรหัสผ่าน")
      isVal = false;
    } 
    return isVal;
  }

  async goDash(){
    this.router.navigate(['/dash']);
  }

  async login() { 
    if(this.validateInput()){
      const response = await this.apiAuthen.invokeLogin(this.user);
       if(response.authen.length > 0){
            this.saveNewSession(response);
        }
        else{
          this.alert.presentMsgWarn("รหัสผู้ใช้งานนี้ ไม่ได้ตั้งค่าสิทธิ์การเข้าใช้โครงการ");      
        }
    }      
  }

  async saveNewSession(response:any){
    if(response.authen[0]!= undefined && response.authen[0].User_id !=undefined && response.authen[0].User_id.toString().trim().length >0){
      
      await this.database.delUser(response.authen[0].User_id)
      await this.database.delUserProject(response.authen[0].User_id);
      await this.database.delProject();

      await this.database.insertUserProjectMaster(response.authen);
      await this.database.insertProjectMaster(response.authen);
      await this.database.insertUser(response.authen[0],response.role[0].code); 

      var dataSession = {
         user_id:response.authen[0].User_id ,
         user_code:response.authen[0].User_Code,
         user_name:response.authen[0].User_Code, 
         user_role:response.role[0].code
      }  

      sessionStorage.setItem('userProfile',  JSON.stringify(dataSession));    
      this.goDash();
    }
  }

  async setSession(userInfo:any){ 
    
    var dataSession = {
        user_id:userInfo.user_id ,
        user_code:userInfo.user_code,
        user_name:userInfo.user_code, 
        user_role:userInfo.user_status
    }    
    sessionStorage.setItem('userProfile',  JSON.stringify(dataSession));    
    this.goDash();
  }
}
