import express from "express";
import { trackProfileViews } from "../controllers/profileViewController.js";
import validateGithubUsername from "../middleware/validateGithubUsername.js";

const statsRouter = express.Router();

statsRouter.route("/:username").get(validateGithubUsername, trackProfileViews);

export default statsRouter;
