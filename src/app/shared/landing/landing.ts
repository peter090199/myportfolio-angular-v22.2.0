import { Component, afterNextRender, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { SiteService } from '../../core/site.service';
import { Home } from '../../pages/home/home';
import { Projects } from '../../pages/projects/projects';
import { Contact } from '../../pages/contact/contact';
import { Skills } from '../../pages/skills/skills';
import { Experience } from '../../pages/experience/experience';
import { About } from '../../pages/about/about';
import { Services } from '../../pages/services/services';
import { Clients } from '../../pages/clients/clients';
import { AskPedsSection } from '../../pages/askpeds-section/askpeds-section';

/** Renders the visible sections in the order configured by the active template. */
@Component({
  imports: [Home, Projects, Contact, Skills, Experience, About, Services, Clients, AskPedsSection],
  selector: 'app-landing',
  styleUrl: './landing.scss',
  templateUrl: './landing.html',
})
export class Landing {
  site = inject(SiteService);
  private route = inject(ActivatedRoute);

  constructor() {
    // Honour /#section deep links once sections exist.
    afterNextRender(() => {
      const id = this.route.snapshot.fragment;
      if (id) setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    });
  }
}
