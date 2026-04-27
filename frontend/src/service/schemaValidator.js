import Ajv from "ajv"
import { contentSchema } from "../assets/materialContentSchema"

const ajv = new Ajv()

export const validate = ajv.compile(contentSchema)