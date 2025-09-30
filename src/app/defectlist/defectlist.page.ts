import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonToolbar ,IonBackButton,IonInfiniteScroll, IonInfiniteScrollContent, InfiniteScrollCustomEvent, NavController } from '@ionic/angular/standalone';
import { ActivatedRoute } from '@angular/router';
import { StringUtil } from '../utils/string.util';
import { IonicModule } from '@ionic/angular'; 
import { addIcons } from 'ionicons';
import { caretBack } from 'ionicons/icons'; 

@Component({
  selector: 'app-defectlist',
  templateUrl: './defectlist.page.html',
  styleUrls: ['./defectlist.page.scss'],
  standalone: true,
  imports: [IonContent,IonicModule, IonToolbar ,IonBackButton, CommonModule, FormsModule,IonInfiniteScroll, IonInfiniteScrollContent, FormsModule]
})
export class DefectlistPage implements OnInit {
  defects:any =[]
  userProfile:any={}
  pageParam:any 
  constructor(private route: ActivatedRoute 
    ,private stringUtil:StringUtil
    ,private navCtrl: NavController
  ) { 
    this.route.queryParams.subscribe(params => {
        this.pageParam = params;  
    }); 
    addIcons({ caretBack });
  }

  async ngOnInit() {
    this.userProfile = this.stringUtil.getUserProfile();
    this.defects = this.stringUtil.getDefectList();  

    sessionStorage.setItem('editImg', "");    
    sessionStorage.setItem('backFromPage', ""); 
    sessionStorage.setItem('marker', "");  
    sessionStorage.setItem('defectSelected', ""); 
    //fortest 
    //  this.defects = [{"pin_num":13,"defect_main_name":"ผนัง","defect_second_name":"ก่ออิฐมอญ","defect_detail_name":"ไม่ก่อประสานมุม","pin_status":1,"req_dfd_id":115,"point":3,"special_status":0,"pin_img":"assets/img/p-red.png"},{"pin_num":14,"defect_main_name":"ผนัง","defect_second_name":"อิฐมอญตะแกรงกรงไก่","defect_detail_name":"ไม่ติด/ติดไม่ครบ","pin_status":1,"req_dfd_id":116,"point":2,"special_status":0,"pin_img":"assets/img/p-red.png"},{"pin_num":15,"defect_main_name":"ผนัง","defect_second_name":"อิฐมอญตะแกรงกรงไก่","defect_detail_name":"ไม่ติด/ติดไม่ครบ","pin_status":1,"req_dfd_id":117,"point":2,"special_status":0,"pin_img":"assets/img/p-red.png"},{"pin_num":16,"defect_main_name":"ผนัง","defect_second_name":"อิฐมอญตะแกรงกรงไก่","defect_detail_name":"ไม่ติด/ติดไม่ครบ","pin_status":1,"req_dfd_id":118,"point":2,"special_status":0,"pin_img":"assets/img/p-red.png"},{"pin_num":17,"defect_main_name":"พื้นคอนกรีตหล่อในที่","defect_second_name":"ผิวบันได","defect_detail_name":"ไม่สะอาด","pin_status":1,"req_dfd_id":119,"point":0.2,"special_status":0,"pin_img":"assets/img/p-red.png"},{"pin_num":18,"defect_main_name":"ผนัง","defect_second_name":"ก่ออิฐมอญ","defect_detail_name":"ไม่ก่อประสานมุม","pin_status":1,"req_dfd_id":120,"point":3,"special_status":0,"pin_img":"assets/img/p-red.png"}];               
  }
  async gone(page:any){
    if(page =='back'){
      sessionStorage.setItem('backFromPage', 'defectlist');
      this.navCtrl.back(); 
    }
  }
  defectSel(defect:any){    
    sessionStorage.setItem('backFromPage',  'defectlist');  
    sessionStorage.setItem('defectSelected',  JSON.stringify(defect));    
    this.navCtrl.back(); 
  }

  onIonInfinite(event: InfiniteScrollCustomEvent) { 
    setTimeout(() => {
      event.target.complete();
    }, 500);
  }
}
