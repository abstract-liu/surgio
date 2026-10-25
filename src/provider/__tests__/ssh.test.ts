import test from 'ava'
import sinon from 'sinon'

import { NodeTypeEnum, SupportProviderEnum, SshNodeConfig } from '../../types'
import { SshNodeConfigValidator } from '../../validators'
import { getSurgeNodes, getSurgeNodeNames } from '../../utils/surge'
import { getClashNodes, getClashNodeNames } from '../../utils/clash'
import CustomProvider from '../CustomProvider'
import * as config from '../../config'

const sandbox = sinon.createSandbox()

test.before(() => {
  sandbox.stub(config, 'getConfig').returns({} as any)
})

test.after.always(() => {
  sandbox.restore()
})

const node: SshNodeConfig = {
  type: NodeTypeEnum.SSH,
  nodeName: 'DevBox',
  hostname: 'fd00::1',
  port: 22,
  username: 'user',
  privateKey: 'surge_key',
  underlyingProxy: 'devProxy',
}

test('custom SSH nodes render in Surge and are omitted from Clash', async (t) => {
  const provider = new CustomProvider('ssh', {
    type: SupportProviderEnum.Custom,
    nodeList: [node],
  })
  const nodes = await provider.getNodeList()
  t.deepEqual(nodes, [node])
  t.is(
    getSurgeNodes(nodes),
    'DevBox = ssh, fd00::1, 22, username=user, private-key=surge_key, underlying-proxy=devProxy',
  )
  t.true(getSurgeNodeNames(nodes).includes('DevBox'))
  t.deepEqual(getClashNodes(nodes), [])
  t.deepEqual(getClashNodeNames(nodes), [])
  const mihomoNodes = nodes.map((item) => ({
    ...item,
    clashConfig: { clashCore: 'clash.meta' as const },
  }))
  t.deepEqual(getClashNodes(mihomoNodes), [])
  t.deepEqual(getClashNodeNames(mihomoNodes), [])
})

test('SSH nodes require valid connection and key fields', (t) => {
  for (const patch of [
    { username: '' },
    { privateKey: '' },
    { privateKey: undefined },
    { hostname: '' },
    { port: 0 },
    { port: 65536 },
  ]) {
    t.false(SshNodeConfigValidator.safeParse({ ...node, ...patch }).success)
  }
})
