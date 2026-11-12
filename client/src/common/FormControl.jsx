/**
 * @fileoverview Unified Form Controls Hub
 * Exports polymorphic `<FormControl as="..." />` and individual sub-components
 * (`FormControl.Input`, `FormControl.Password`, `FormControl.Select`, `FormControl.DatePicker`, `FormControl.Phone`, etc.).
 *
 * All controls seamlessly integrate with React Hook Form either via:
 * 1. Direct props: `register={register}`, `errors={errors}`, `setValue={setValue}`, `watch={watch}`
 * 2. Context: Wrapping in `<FormProvider {...methods}>`
 */

import FormInput from "./FormControls/FormInput";
import FormPassword from "./FormControls/FormPassword";
import FormSelect from "./FormControls/FormSelect";
import FormNumberStepper from "./FormControls/FormNumberStepper";
import FormTextarea from "./FormControls/FormTextarea";
import FormDatePicker from "./FormControls/FormDatePicker";
import FormPhoneInput from "./FormControls/FormPhoneInput";
import FormTimePicker from "./FormControls/FormTimePicker";

export {
  FormInput,
  FormPassword,
  FormSelect,
  FormNumberStepper,
  FormTextarea,
  FormDatePicker,
  FormPhoneInput,
  FormTimePicker,
};

/**
 * Polymorphic Form Control Wrapper
 *
 * @param {Object} props
 * @param {"input"|"password"|"select"|"textarea"|"stepper"|"date"|"datepicker"|"phone"|"time"|"timepicker"} [props.as="input"] - Component variant
 */
export default function FormControl({ as = "input", ...props }) {
  if (as === "password") {
    return <FormPassword {...props} />;
  }
  if (as === "select") {
    return <FormSelect {...props} />;
  }
  if (as === "textarea") {
    return <FormTextarea {...props} />;
  }
  if (as === "stepper") {
    return <FormNumberStepper {...props} />;
  }
  if (as === "date" || as === "datepicker") {
    return <FormDatePicker {...props} />;
  }
  if (as === "time" || as === "timepicker") {
    return <FormTimePicker {...props} />;
  }
  if (as === "phone" || as === "tel") {
    return <FormPhoneInput {...props} />;
  }
  return <FormInput {...props} />;
}

// Sub-component attachments for clean dot-notation access
FormControl.Input = FormInput;
FormControl.Password = FormPassword;
FormControl.Select = FormSelect;
FormControl.NumberStepper = FormNumberStepper;
FormControl.Textarea = FormTextarea;
FormControl.DatePicker = FormDatePicker;
FormControl.TimePicker = FormTimePicker;
FormControl.Time = FormTimePicker;
FormControl.Phone = FormPhoneInput;
