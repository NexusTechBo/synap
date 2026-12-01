import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-glass-background',
  templateUrl: './glass-background.component.html',
  host: {
    class:
      'relative overflow-clip bg-gradient-to-b from-[#eef2f7] via-[#f5f7fa] to-[#eef3f6] dark:from-[#12151b] dark:via-[#14181e] dark:to-[#111419]',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GlassBackgroundComponent {}
