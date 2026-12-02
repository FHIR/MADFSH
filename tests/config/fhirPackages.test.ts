import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DefaultRegistryClient } from 'fhir-package-loader';
import { create } from 'tar';
import { getRemoteProfile } from '../../src/analysis/elementDetails';
import { identifyAndLoadDependencyPackages } from '../../src/config/fhirPackages';
import type { RuntimeSettings } from '../../src/config/settings';

test('loads a profile from a downloaded FHIR package', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'madfsh-fhir-'));
  const profile = {
    resourceType: 'StructureDefinition',
    id: 'sample',
    url: 'https://example.org/StructureDefinition/sample'
  };
  try {
    jest.spyOn(os, 'homedir').mockReturnValue(root);
    const manifest = { name: 'example.profiles', version: '1.0.0' };
    const folder = path.join(root, 'package');
    fs.mkdirSync(folder);
    fs.writeFileSync(path.join(folder, 'package.json'), JSON.stringify(manifest));
    fs.writeFileSync(path.join(folder, 'sample.json'), JSON.stringify(profile));
    const file = path.join(root, 'profiles.tgz');
    await create({ cwd: root, file, gzip: true }, ['package']);
    jest
      .spyOn(DefaultRegistryClient.prototype, 'download')
      .mockImplementation(async () => fs.createReadStream(file));
    fs.writeFileSync(
      path.join(root, 'sushi-config.yaml'),
      'dependencies:\n  example.profiles: 1.0.0\n'
    );

    const settings = { outputRoot: root, remoteProfile: false } as RuntimeSettings;
    await identifyAndLoadDependencyPackages(settings);
    expect(getRemoteProfile(profile.url, settings)).toEqual(profile);
  } finally {
    jest.restoreAllMocks();
    fs.rmSync(root, { recursive: true, force: true });
  }
});
