import {
  Button,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  MenuItem,
  Pagination,
  Select,
  Stack,
  Typography,
} from '@mui/material';

const notificationTypes = ['All', 'Placement', 'Result', 'Event'];
const limits = [5, 10, 15];

function Filters({
  type,
  limit,
  page,
  pageCount,
  onTypeChange,
  onLimitChange,
  onPageChange,
  onReset,
}) {
  return (
    <Card variant="outlined">
      <CardContent>
        <Stack spacing={2}>
          <Typography variant="h6">Filters</Typography>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <FormControl fullWidth size="small">
              <InputLabel id="type-filter-label">Type</InputLabel>
              <Select
                labelId="type-filter-label"
                value={type}
                label="Type"
                onChange={(event) => onTypeChange(event.target.value)}
              >
                {notificationTypes.map((item) => (
                  <MenuItem key={item} value={item}>
                    {item}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth size="small">
              <InputLabel id="limit-filter-label">Limit</InputLabel>
              <Select
                labelId="limit-filter-label"
                value={limit}
                label="Limit"
                onChange={(event) => onLimitChange(Number(event.target.value))}
              >
                {limits.map((item) => (
                  <MenuItem key={item} value={item}>
                    {item}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Button variant="outlined" onClick={onReset}>
              Reset
            </Button>
          </Stack>

          <Pagination
            count={pageCount}
            page={page}
            onChange={(_, value) => onPageChange(value)}
            color="primary"
          />
        </Stack>
      </CardContent>
    </Card>
  );
}

export default Filters;
