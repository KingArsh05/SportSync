import { ApiError } from "../utils/ApiError.js";

const asyncHandler = (fn) => async (req, res, next) => {
  try {
    await fn(req, res, next);
  } catch (error) {
    console.error("\n🔥 AsyncHandler Error:");

    // 1. MongoDB Collection Validation Error
    if (error.code === 121 && error.errInfo) {
      console.error("Error Type: MongoDB Document Validation");
      console.error("Error Code:", error.code);
      console.error("Collection Validation Details:");
      console.dir(error.errInfo.details, { depth: null, colors: true });

      console.error(
        "Full Error Response:",
        JSON.stringify(error.errInfo, null, 2)
      );
    }

    // 2. Mongoose Validation Error
    else if (error.name === "ValidationError") {
      console.error("Error Type: Mongoose Validation");

      Object.entries(error.errors).forEach(([field, detail]) => {
        console.error(`Field: ${field}`);
        console.error(`Message: ${detail.message}`);
        console.error(`Value: ${detail.value}`);
        console.error("---");
      });
    }

    // 3. Other MongoDB Errors
    else if (error.name === "MongoServerError") {
      console.error("Error Type: MongoDB Server Error");
      console.error("Code:", error.code);
      console.error("Message:", error.message);
      console.dir(error, { depth: null, colors: true });
    }

    // 4. Other Errors
    else {
      console.error("Error Type:", error.name);
      console.error("Message:", error.message);
      console.error("Stack:", error.stack);
    }

    // Preserve existing ApiError
    if (error instanceof ApiError) {
      return next(error);
    }

    // Wrap unexpected errors
    return next(
      new ApiError(
        error.statusCode || 500,
        error.message || "Internal Server Error",
        error.errors || ["Unexpected server error"],
        error.stack
      )
    );
  }
};

export { asyncHandler };