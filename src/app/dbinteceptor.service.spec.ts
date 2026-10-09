import { TestBed } from '@angular/core/testing';
import { DbinteceptorService } from './dbinteceptor.service';

describe('DbinteceptorService', () => {
  let service: DbinteceptorService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DbinteceptorService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
