import asyncio, sys
sys.path.insert(0,'/home/claude/mk'); import mock2, mock
from mock import shot
mock.CSS += r"""
.thm .day:not(.legal):not(.pto):not(.off):not(.pre):not(.ctx):not(.leave){background:color-mix(in srgb,var(--surface) 12%,transparent)!important}
.thm .day.off,.thm .day.ctx{background:repeating-linear-gradient(135deg,color-mix(in srgb,var(--off) 25%,transparent) 0 5px,color-mix(in srgb,var(--off-hatch) 55%,transparent) 5px 7px)!important}
.thm .day.legal{background:color-mix(in srgb,var(--c-legal) 80%,transparent)!important}
.thm .day.pto{background:color-mix(in srgb,var(--pto) 84%,transparent)!important}
.thm .day{border-color:color-mix(in srgb,var(--line) 85%,#8a8170)}
"""
asyncio.run(shot("pto-312-A2-month-flow-light","basic",mock2.A))
