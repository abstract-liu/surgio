import { z } from 'zod'

import { NodeTypeEnum } from '../types'

import { PortValidator, SimpleNodeConfigValidator } from './common'

export const SshNodeConfigValidator = SimpleNodeConfigValidator.extend({
  type: z.literal(NodeTypeEnum.SSH),
  hostname: z.string().min(1),
  port: PortValidator,
  username: z.string().min(1),
  privateKey: z.string().min(1),
})
