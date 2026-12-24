import { JAR_ICONS } from './models';
import { JAR_ICON_SVGS } from './icons';

describe('JAR_ICON_SVGS', () => {
  it('should have an SVG for every jar icon', () => {
    expect(Object.keys(JAR_ICON_SVGS)).toEqual([...JAR_ICONS]);
    for (const icon of JAR_ICONS) {
      expect(JAR_ICON_SVGS[icon]).toContain('svg');
    }
  });
});
