import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { LanguageService } from './language.service';

describe('LanguageService', () => {
  let i18n: LanguageService;

  beforeEach(() => {
    location.hash = '';
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    i18n = TestBed.inject(LanguageService);
  });

  it('formats English numbers with commas and a real minus sign (U+2212)', () => {
    expect(i18n.fmt(3929581)).toBe('3,929,581');
    expect(i18n.sfmt(215777)).toBe('+215,777');
    expect(i18n.sfmt(-117044)).toBe('−117,044');
    expect(i18n.pfmt(5.8)).toBe('+5.8%');
    expect(i18n.pfmt(-7.4)).toBe('−7.4%');
    expect(i18n.pfmt(0)).toBe('0.0%');
  });

  it('formats Georgian numbers with a no-break space and a decimal comma', () => {
    i18n.lang.set('ka');
    expect(i18n.fmt(3929581)).toBe('3 929 581');
    expect(i18n.sfmt(-4158)).toBe('−4 158');
    expect(i18n.pfmt(5.8)).toBe('+5,8%');
  });

  it('fills {placeholders} and switches the strings with the language', () => {
    expect(i18n.t('ofN', { a: 8, b: 11 })).toBe('8 of 11');
    i18n.lang.set('ka');
    expect(i18n.t('ofN', { a: 8, b: 11 })).toBe('8 / 11');
  });

  it('toggle() switches language and writes it to the URL hash', () => {
    i18n.toggle();
    expect(i18n.lang()).toBe('ka');
    expect(location.hash).toBe('#ka');
    i18n.toggle();
    expect(i18n.lang()).toBe('en');
    expect(location.hash).toBe('#en');
  });

  it('uses the short and tiny chart names from the content files', () => {
    expect(i18n.name('KK', 'tiny')).toBe('K. Kartli');
    i18n.lang.set('ka');
    expect(i18n.name('KK', 'short')).toBe('ქვემო ქართლი');
  });
});
