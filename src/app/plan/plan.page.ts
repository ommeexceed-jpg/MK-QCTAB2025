import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent,IonInfiniteScroll, IonInfiniteScrollContent, InfiniteScrollCustomEvent, NavController } from '@ionic/angular/standalone';
import { DatabaseService } from '../services/database.service';
import { ActivatedRoute } from '@angular/router';
import { StringUtil } from '../utils/string.util';

@Component({
  selector: 'app-plan',
  templateUrl: './plan.page.html',
  styleUrls: ['./plan.page.scss'],
  standalone: true,
  imports: [IonContent, CommonModule, FormsModule,IonInfiniteScroll, IonInfiniteScrollContent]
})
export class PlanPage implements OnInit {
  plans:any =[]
  userProfile:any={}
  pageParam:any 

  constructor(private route: ActivatedRoute 
    ,private database: DatabaseService
    ,private stringUtil:StringUtil
    ,private navCtrl: NavController
  ) {

    this.route.queryParams.subscribe(params => {
        this.pageParam = params;  
    }); 
  }

  async ngOnInit() {
     this.userProfile = this.stringUtil.getUserProfile();
     this.plans = await this.database.getPlan(this.pageParam.request_dt_id);
  }

  planSel(plan:any){ 

    const planSelected = {
        request_dt_id: this.pageParam.request_dt_id,
        plan: plan
    }   
    sessionStorage.setItem('backFromPage',  'plan');            
    sessionStorage.setItem('planSelected',  JSON.stringify(planSelected));        
    this.navCtrl.back(); 
  }

  onIonInfinite(event: InfiniteScrollCustomEvent) { 
    setTimeout(() => {
      event.target.complete();
    }, 500);
  }
}
