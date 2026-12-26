import { createSignal } from 'solid-js';
import { Chart, Stack, ToggleButton } from 'iu';
export default function Example() {
  const [forecast, showForecast] = createSignal(false);
  return (
    <Stack>
      <Chart
        label="Monthly change"
        data={[
          { label: 'Apr', value: forecast() ? 8 : 12 },
          { label: 'May', value: forecast() ? -2 : -4 },
          { label: 'Jun', value: forecast() ? 14 : 8 },
        ]}
      />
      <ToggleButton pressed={forecast()} onPressedChange={showForecast}>
        Forecast
      </ToggleButton>
    </Stack>
  );
}
