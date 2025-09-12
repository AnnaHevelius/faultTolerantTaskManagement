import {Component, Inject, Input} from '@angular/core';
import {MenubarModule} from 'primeng/menubar';
import {MenuModule} from 'primeng/menu';
import {Drawer} from 'primeng/drawer';
import {ButtonModule} from 'primeng/button';
import {CardModule} from 'primeng/card';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'menu-component',
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.scss'],
  imports: [
    MenubarModule,
    MenuModule,
    Drawer,
    ButtonModule,
    CardModule],
  standalone: true,
})
export class MenuComponent {
  @Input() text = '';

  items = [{
    label: 'Test',
    icon: 'pi pi-list',
    command: () => {
      this.router.navigate(['../answer'], { relativeTo: this.route });
    }
  },
    {
      label: 'Dashboard',
      icon: 'pi pi-cog',
      command: () => {
        this.router.navigate(['../dashboard'], { relativeTo: this.route });
      },
    },]

  constructor(private router: Router,
              private route: ActivatedRoute,) {
  }
}
