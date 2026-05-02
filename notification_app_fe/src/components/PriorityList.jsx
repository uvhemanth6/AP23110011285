import {
  Card,
  CardContent,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';

function getTypeColor(type) {
  if (type === 'Placement') {
    return 'error';
  }

  if (type === 'Result') {
    return 'warning';
  }

  return 'info';
}

function PriorityList({ notifications }) {
  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Priority Inbox
        </Typography>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Type</TableCell>
                <TableCell>Message</TableCell>
                <TableCell>Timestamp</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {notifications.map((notification) => (
                <TableRow
                  key={notification.ID}
                  hover
                  sx={{
                    backgroundColor:
                      notification.Type === 'Placement'
                        ? 'rgba(211, 47, 47, 0.08)'
                        : 'inherit',
                  }}
                >
                  <TableCell>
                    <Chip
                      label={notification.Type}
                      color={getTypeColor(notification.Type)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>{notification.Message}</TableCell>
                  <TableCell>{notification.Timestamp}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );
}

export default PriorityList;
