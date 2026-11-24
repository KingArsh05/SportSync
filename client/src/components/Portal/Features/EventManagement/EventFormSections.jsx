import FormControl from "../../../../common/FormControl";

export default function EventFormSections({
  register,
  control,
  setValue,
  errors,
  selectedEventType,
}) {
  return (
    <div className="space-y-3.5">
      {/* SECTION 1: Basic Information */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 pb-1 border-b border-[#E5D7C2]/60 dark:border-[#493A29]/60">
          <span className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-black bg-[#F2EBDD] dark:bg-[#292622] text-[#825329] dark:text-[#D6B477] border border-[#E5D7C2] dark:border-[#493A29]">
            1
          </span>
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#26231F] dark:text-[#F5F1E8]">
            Basic Information
          </h2>
        </div>

        <FormControl.Input
          id="event_name"
          name="event_name"
          label="Event Name"
          placeholder="e.g. Annual PTU Inter-College Athletics Meet"
          register={register}
          errors={errors}
          rules={{
            required: {
              value: true,
              message: "Event name is required",
            },
            minLength: { value: 3, message: "Must be at least 3 characters" },
            maxLength: { value: 100, message: "Cannot exceed 100 characters" },
          }}
        />

        <FormControl.Textarea
          id="description"
          name="description"
          label="Event Description"
          rows={2}
          textareaClassName="min-h-[110px] sm:min-h-0"
          placeholder="Event details, schedule notes, or trial instructions..."
          register={register}
          errors={errors}
          rules={{
            required: {
              value: true,
              message: "Description is required",
            },
            maxLength: {
              value: 500,
              message: "Description cannot exceed 500 characters",
            },
          }}
        />
      </div>

      {/* SECTION 2: Participation Configuration */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 pb-1 border-b border-[#E5D7C2]/60 dark:border-[#493A29]/60">
          <span className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-black bg-[#F2EBDD] dark:bg-[#292622] text-[#825329] dark:text-[#D6B477] border border-[#E5D7C2] dark:border-[#493A29]">
            2
          </span>
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#26231F] dark:text-[#F5F1E8]">
            Participation Configuration
          </h2>
        </div>

        {selectedEventType === "team" ? (
          <div className="grid grid-cols-2 md:grid-cols-7 gap-3">
            <div className="col-span-2 md:col-span-3">
              <FormControl.Select
                id="event_type"
                name="event_type"
                label="Event Type"
                options={[
                  { value: "individual", label: "Individual Sport" },
                  { value: "team", label: "Team Event" },
                ]}
                control={control}
                errors={errors}
                rules={{ required: "Event Type is required" }}
              />
            </div>

            <div className="col-span-1 md:col-span-2">
              <FormControl.NumberStepper
                id="max_teams"
                name="max_teams"
                label="Max Teams"
                min={2}
                max={64}
                step={1}
                control={control}
                errors={errors}
                rules={{
                  required: {
                    value: true,
                    message: "Max teams required",
                  },
                  min: {
                    value: 2,
                    message: "Min 2 teams",
                  },
                  max: {
                    value: 64,
                    message: "Max 64 teams",
                  },
                }}
              />
            </div>

            <div className="col-span-1 md:col-span-2">
              <FormControl.NumberStepper
                id="max_members"
                name="max_members"
                label="Members / Team"
                min={2}
                max={30}
                step={1}
                control={control}
                errors={errors}
                rules={{
                  required: {
                    value: true,
                    message: "Max members required",
                  },
                  min: {
                    value: 2,
                    message: "Min 2 members",
                  },
                  max: {
                    value: 30,
                    message: "Max 30 members",
                  },
                }}
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
            <div className="md:col-span-3">
              <FormControl.Select
                id="event_type"
                name="event_type"
                label="Event Type"
                options={[
                  { value: "individual", label: "Individual Sport" },
                  { value: "team", label: "Team Event" },
                ]}
                control={control}
                errors={errors}
                rules={{ required: "Event Type is required" }}
              />
            </div>

            <div className="md:col-span-4">
              <FormControl.NumberStepper
                id="max_participants"
                name="max_participants"
                label="Max Participants"
                min={0}
                max={1000}
                step={5}
                allowZeroAsUnspecified={true}
                unspecifiedLabel="Unspecified (No Limit)"
                control={control}
                errors={errors}
                rules={{
                  max: {
                    value: 1000,
                    message: "Cannot exceed 1,000 participants",
                  },
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* SECTION 3: Event Schedule */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 pb-1 border-b border-[#E5D7C2]/60 dark:border-[#493A29]/60">
          <span className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-black bg-[#F2EBDD] dark:bg-[#292622] text-[#825329] dark:text-[#D6B477] border border-[#E5D7C2] dark:border-[#493A29]">
            3
          </span>
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#26231F] dark:text-[#F5F1E8]">
            Event Schedule & Level
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-7 gap-3">
          <div className="col-span-2 md:col-span-3">
            <FormControl.Select
              id="event_level"
              name="event_level"
              label="Event Level"
              options={[
                "International Level",
                "National Level / Inter-University Level",
                "State Level / University Level",
                "Institute Level",
              ].map((item) => ({ value: item, label: item }))}
              control={control}
              errors={errors}
              rules={{ required: "Event Level is required" }}
            />
          </div>

          <div className="col-span-1 md:col-span-2">
            <FormControl.DatePicker
              id="event_date"
              name="event_date"
              label="Event Date"
              placeholder="DD / MM / YYYY"
              register={register}
              setValue={setValue}
              control={control}
              errors={errors}
              minYear={new Date().getFullYear()}
              maxYear={new Date().getFullYear() + 1}
              rules={{
                required: "Event date is required",
                validate: (val) => {
                  if (!val) return "Event date is required";
                  const selected = new Date(val);
                  if (isNaN(selected.getTime())) return "Invalid date";
                  return true;
                },
              }}
            />
          </div>

          <div className="col-span-1 md:col-span-2">
            <FormControl.TimePicker
              id="event_time"
              name="event_time"
              label="Event Time"
              interval={30}
              format="12h"
              minTime="06:00"
              maxTime="21:00"
              control={control}
              errors={errors}
              rules={{ required: "Event time is required" }}
            />
          </div>
        </div>
      </div>

      {/* SECTION 4: Location and Eligibility */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 pb-1 border-b border-[#E5D7C2]/60 dark:border-[#493A29]/60">
          <span className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-black bg-[#F2EBDD] dark:bg-[#292622] text-[#825329] dark:text-[#D6B477] border border-[#E5D7C2] dark:border-[#493A29]">
            4
          </span>
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#26231F] dark:text-[#F5F1E8]">
            Location & Eligibility
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <FormControl.Input
            id="venue"
            name="venue"
            label="Event Venue"
            placeholder="e.g. Football Stadium, GNDEC Campus"
            register={register}
            errors={errors}
            rules={{
              required: {
                value: true,
                message: "Venue is required",
              },
              minLength: { value: 3, message: "Must be at least 3 characters" },
              maxLength: {
                value: 200,
                message: "Cannot exceed 200 characters",
              },
            }}
          />

          <FormControl.Select
            id="category"
            name="category"
            label="Event Category"
            options={[
              {
                value: "Both",
                label: (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="text-sm font-semibold leading-none w-4 text-center shrink-0">
                      ⚥
                    </span>
                    <span>Both (Open)</span>
                  </span>
                ),
              },
              {
                value: "Male",
                label: (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="text-sm font-semibold leading-none w-4 text-center shrink-0">
                      ♂
                    </span>
                    <span>Male</span>
                  </span>
                ),
              },
              {
                value: "Female",
                label: (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="text-sm font-semibold leading-none w-4 text-center shrink-0">
                      ♀
                    </span>
                    <span>Female</span>
                  </span>
                ),
              },
            ]}
            control={control}
            errors={errors}
            rules={{ required: "Category is required" }}
          />
        </div>
      </div>
    </div>
  );
}
