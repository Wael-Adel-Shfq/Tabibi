import { Component, computed, inject, input } from '@angular/core';
import { ListingPhoto } from '../../../shared/components/listing-photo/listing-photo';
import { ContactActions } from '../../../shared/components/contact-actions/contact-actions';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../../core/i18n/language.service';
import { DoctorsService } from '../doctors.service';
import { Doctor, withoutRegions } from '../../../core/models/entities';

@Component({
  imports: [RouterLink, ContactActions, ListingPhoto],
  selector: 'app-doctor-home-card',
  styleUrl: './doctor-home-card.css',
  templateUrl: './doctor-home-card.html',
})
export class DoctorHomeCard {
  protected readonly language = inject(LanguageService);

  private readonly service = inject(DoctorsService);

  readonly doctor = input.required<Doctor>();

  protected readonly place = computed(() => withoutRegions(this.doctor().location_chain));
  protected readonly photo = computed(() => this.service.imageUrl(this.doctor().image_path));
}
