import { Component } from '@angular/core';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';

@Component({
  selector: 'app-dashboard',
  imports: [IonContent, IonHeader, IonTitle, IonToolbar],
  templateUrl: './dashboard.html',
})
export class DashboardPage {}
