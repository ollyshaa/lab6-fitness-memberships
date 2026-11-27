import {
  Component,
  input,
  OnChanges,
  output,
  SimpleChanges
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { MembershipInput } from './membership';
import {
  integerInRange,
  priceInRange,
  trimmedTextRange
} from './membership-validators';

@Component({
  selector: 'app-membership-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './membership-form.html'
})
export class MembershipFormComponent implements OnChanges {
  readonly disabled = input(false);
  readonly resetToken = input(0);
  readonly saved = output<MembershipInput>();

  readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [trimmedTextRange(2, 100)]
    }),
    trainingType: new FormControl('', {
      nonNullable: true,
      validators: [trimmedTextRange(2, 100)]
    }),
    durationDays: new FormControl<number | null>(null, {
      validators: [Validators.required, integerInRange(1, 365)]
    }),
    visitLimit: new FormControl<number | null>(null, {
      validators: [Validators.required, integerInRange(1, 200)]
    }),
    price: new FormControl<number | null>(null, {
      validators: [Validators.required, priceInRange(1, 100000)]
    }),
    isActive: new FormControl<boolean>(true, {
      nonNullable: true
    })
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['resetToken'] && !changes['resetToken'].firstChange) {
      this.form.reset({
        name: '',
        trainingType: '',
        durationDays: null,
        visitLimit: null,
        price: null,
        isActive: true
      });
    }
  }

  submit(): void {
    if (this.disabled()) return;
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const raw = this.form.getRawValue();
    if (
      raw.durationDays === null ||
      raw.visitLimit === null ||
      raw.price === null
    ) {
      return;
    }

    this.saved.emit({
      name: raw.name.trim(),
      trainingType: raw.trainingType.trim(),
      durationDays: Math.trunc(Number(raw.durationDays)),
      visitLimit: Math.trunc(Number(raw.visitLimit)),
      price: Math.round(Number(raw.price) * 100) / 100,
      isActive: Boolean(raw.isActive)
    });
  }
}
