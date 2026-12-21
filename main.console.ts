import {defineCli} from "raiton/core"
import KitHealthcareCommand from "./source/commands/definitions.ts"

export default defineCli({
  packages: [],
  commands: [KitHealthcareCommand],
})
