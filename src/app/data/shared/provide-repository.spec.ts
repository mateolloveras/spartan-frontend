import { Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRepository } from './provide-repository';

abstract class SampleRepository {
  abstract name(): string;
}

@Injectable()
class HttpSampleRepository extends SampleRepository {
  name(): string {
    return 'http';
  }
}

@Injectable()
class InMemorySampleRepository extends SampleRepository {
  name(): string {
    return 'fake';
  }
}

const impls = { http: HttpSampleRepository, fake: InMemorySampleRepository };

describe('provideRepository', () => {
  it('injects the fake when useFake is true', () => {
    TestBed.configureTestingModule({ providers: [provideRepository(SampleRepository, impls, true)] });
    expect(TestBed.inject(SampleRepository).name()).toBe('fake');
  });

  it('injects the HTTP implementation when useFake is false', () => {
    TestBed.configureTestingModule({ providers: [provideRepository(SampleRepository, impls, false)] });
    expect(TestBed.inject(SampleRepository).name()).toBe('http');
  });
});
