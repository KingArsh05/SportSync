import { useForm } from "react-hook-form";
import FormControl from "../../../common/FormControl";
import axios from "axios";
import CustomDialog from "../../../common/CustomDialog";

export default function CreateNewStudent() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({
    defaultValues: {},
  });

  const API_URL = import.meta.env.VITE_API_URL;

  const onSubmit = async (data) => {
    try {
      const response = await axios.post(
        `${API_URL}/user/register-new-student`,
        { newUserName: data.newUserName },
        { withCredentials: true },
      );

      if (response.data.success) {
        
        <CustomDialog>
            <>
                <div>
                    <h1>Student Credentials</h1>
                    <p>Username: {response.data.generatedEmail}</p>
                    <p>Password: {response.data.generatedPassword}</p>
                    <button onClick={() => reset()}>Close</button>
                </div>
            </>
        </CustomDialog>
      } 
    } catch (error) {
      console.error("Error creating new student:", error);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div>
          <FormControl
            label="NewUserName"
            id="newUserName"
            type="text"
            placeholder="Enter the new username"
            rules={{
              required: {
                value: true,
                message: "New username is required",
              },
              minLength: {
                value: 3,
                message: "New username must be at least 3 characters long",
              },
              maxLength: {
                value: 30,
                message: "New username must be at most 30 characters long",
              },
              pattern: {
                value: /^[a-zA-Z0-9_]+$/,
                message:
                  "New username can only contain letters, numbers, and underscores",
              },
            }}
            register={register}
            errors={errors}
          />

          <button type="submit" disabled={isSubmitting}>
            Create Student
          </button>
        </div>
      </form>
      <div>
        <h2>All Provisional Students</h2>
        <div></div>
      </div>
    </div>
  );
}
