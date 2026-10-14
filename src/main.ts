import { platformBrowser } from '@angular/platform-browser';
import { AppModule } from './app/app-module';

platformBrowser().bootstrapModule(AppModule, {
  
})
  .catch(err => console.error(err));

  // ====================Way 2=========================

// import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
// import { AppModule } from './app/app-module';

// platformBrowserDynamic()
//   .bootstrapModule(AppModule)
//   .catch((err: any) => console.error(err));

