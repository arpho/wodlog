import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomSliderComponent } from './custom-slider.component';

describe('CustomSliderComponent', () => {
  let component: CustomSliderComponent;
  let fixture: ComponentFixture<CustomSliderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomSliderComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomSliderComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('maxValue', 10);
    fixture.componentRef.setInput('iconType', 'bar');
    fixture.detectChanges();
  });

  it('should render 10 RPE bars, select value on click, and compute color bands', () => {
    const items = fixture.nativeElement.querySelectorAll('.slider-item');
    expect(items.length).toBe(10);

    component.selectValue(8);
    expect(component.value()).toBe(8);
    expect(component.getColor(3)).toBe('success');
    expect(component.getColor(6)).toBe('primary');
    expect(component.getColor(8)).toBe('warning');
    expect(component.getColor(9)).toBe('medium');
  });
});
