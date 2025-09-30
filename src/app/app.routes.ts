import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'init',
    pathMatch: 'full',
  },{
    path: 'init',
    loadComponent: () => import('./init/init.page').then((m) => m.InitPage),
  },{
    path: 'login',
    loadComponent: () => import('./login/login.page').then( m => m.LoginPage)
  },{
    path: 'dash',
    loadComponent: () => import('./dash/dash.page').then( m => m.DashPage)
  },{
    path: 'pjlist',
    loadComponent: () => import('./pjlist/pjlist.page').then( m => m.PjlistPage)
  },{
    path: 'defect',
    loadComponent: () => import('./defect/defect.page').then( m => m.DefectPage)
  },{
    path: 'document',
    loadComponent: () => import('./document/document.page').then( m => m.DocumentPage)
  },{
    path: 'plan',
    loadComponent: () => import('./plan/plan.page').then( m => m.PlanPage)
  },{    
    path: 'defectlist',
    loadComponent: () => import('./defectlist/defectlist.page').then( m => m.DefectlistPage)
  },
  {
    path: 'defectuse',
    loadComponent: () => import('./defectuse/defectuse.page').then( m => m.DefectusePage)
  },{
    path: 'draw',
    loadComponent: () => import('./draw/draw.page').then( m => m.DrawPage)
  },{
    path: 'defectcheck',
    loadComponent: () => import('./defectcheck/defectcheck.page').then( m => m.DefectcheckPage)
  },{
    path: 'defectcheck',
    loadComponent: () => import('./defectcheck/defectcheck.page').then( m => m.DefectcheckPage)
  },
  {
    path: 'pjsign',
    loadComponent: () => import('./pjsign/pjsign.page').then( m => m.PjsignPage)
  },
  {
    path: 'specialimage',
    loadComponent: () => import('./specialimage/specialimage.page').then( m => m.SpecialimagePage)
  }
  
];
