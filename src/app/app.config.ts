import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideNativeDateAdapter } from '@angular/material/core';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Enables HttpClient app-wide so services can call the REST API.
    provideHttpClient(withFetch()),
    // Lets the Material datepicker parse/format native JS Date objects.
    provideNativeDateAdapter(),
  ]
};
