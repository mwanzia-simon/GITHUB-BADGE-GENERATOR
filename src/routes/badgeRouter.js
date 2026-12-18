import express from "express"
import { getProfileBadge } from "../controllers/badgeController.js"
import validateGithubUsername from "../middleware/validateGithubUsername.js"

const badgeRouter = express.Router()

badgeRouter.route("/:username").get(validateGithubUsername, getProfileBadge)

export default badgeRouter