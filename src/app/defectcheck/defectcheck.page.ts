import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NavController } from '@ionic/angular/standalone';
import { IonicModule } from '@ionic/angular'; 
import { DatabaseService } from '../services/database.service';
import { StringUtil } from '../utils/string.util';  
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-defectcheck',
  templateUrl: './defectcheck.page.html',
  styleUrls: ['./defectcheck.page.scss'],
  standalone: true,
  imports: [ IonicModule, CommonModule, FormsModule]
})
export class DefectcheckPage implements OnInit {
  defectMains:any
  userProfile:any={}
  pageParam:any    
  constructor(private route: ActivatedRoute 
        ,private database: DatabaseService
        ,private stringUtil:StringUtil   
        ,private navCtrl: NavController
      ) { }

  ngOnInit() {
    this.userProfile = this.stringUtil.getUserProfile();

    sessionStorage.setItem('editImg', "");    
    sessionStorage.setItem('backFromPage', ""); 
    sessionStorage.setItem('marker', "");  
    sessionStorage.setItem('defectSelected', ""); 

    this.route.queryParams.subscribe(params => {
      this.pageParam = params;  
        if(this.pageParam != undefined && this.pageParam.request_dt_id != undefined){
          this.bindDefect();
        }
    });     
    
  }
  async gone(page:any){
    if(page =='back'){
      sessionStorage.setItem('backFromPage', 'defectcheck');  
      this.navCtrl.back();
    }    
    else if(page =='back_complete'){ 
      sessionStorage.setItem('backFromPage', 'defectcheckComplete');  
      this.navCtrl.back();
    }
  }
  async bindDefect(){
    const result = await this.database.getDfsCheck(this.pageParam.request_dt_id,this.userProfile.user_code);
    if(result!=undefined && result.length>0){   
      var oldDfm ="";
      this.defectMains=[];
      var defectSeconds:any=[];

      for(let item of result){
        //defect main list
        var check_status =false;
        if(oldDfm ==""){
          oldDfm =item.defect_main_name;
        }

        if(oldDfm!=item.defect_main_name){
          this.defectMains.push({
            request_dt_id : this.pageParam.request_dt_id ,
            defect_main_name: oldDfm,
            dfs:defectSeconds
          });
          defectSeconds =[];
          oldDfm = item.defect_main_name;
        }

        //defect second list
        if(item.check_status==null || item.check_status=='' ||  item.check_status==undefined ||  item.check_status=='Y' ||  item.check_status==true){
          check_status =true;
        }
        
        defectSeconds.push({
          defect_second_id: item.defect_second_id,
          defect_second_name: item.defect_second_name,
          check_status:check_status
        });
      }

        //last rows 
        this.defectMains.push({
          request_dt_id : this.pageParam.request_dt_id ,
          defect_main_name: oldDfm,
          dfs:defectSeconds
        });
        
        defectSeconds =[];
    }
  }

  async saveCheckDFS(){
    var dfsUnCheckArr =[];

    for(let dfm of this.defectMains){
      for(let dfs of dfm.dfs){ 
        if(!dfs.check_status){
          dfsUnCheckArr.push(dfs.defect_second_id); 
        } 
      }
    }
    await this.database.delPJReqAuditDFS(this.pageParam.request_dt_id, this.userProfile.user_code);
    if(dfsUnCheckArr.length>0){      
      await this.database.insertPJReqAuditDFS(this.pageParam.request_dt_id, this.userProfile.user_code,dfsUnCheckArr);      
    } 
    this.gone('back_complete'); 
  }
 
}
