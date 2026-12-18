import {
  GithubLookupError,
  githubUsernameExists,
} from "../services/githubUserService.js";

const githubUsernamePattern =
  /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/;

const validateGithubUsername = async (req, res, next) => {
  const { username } = req.params;

  if (!githubUsernamePattern.test(username)) {
    return res.status(400).json({
      success: false,
      message: "Invalid GitHub username format.",
    });
  }

  try {
    const exists = await githubUsernameExists(username);

    if (!exists) {
      return res.status(404).json({
        success: false,
        message: "GitHub username not found.",
      });
    }

    return next();
  } catch (error) {
    if (!(error instanceof GithubLookupError)) {
      return next(error);
    }

    return res.status(503).json({
      success: false,
      message: "Could not verify the username with GitHub. Please try again.",
    });
  }
};

export default validateGithubUsername;
