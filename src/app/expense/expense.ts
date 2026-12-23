import { Component } from '@angular/core';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';

@Component({
  selector: 'app-expense',
  imports: [IonContent, IonHeader, IonTitle, IonToolbar],
  templateUrl: './expense.html',
})
export class ExpensePage {}
