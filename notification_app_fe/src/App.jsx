import { useEffect, useMemo, useState } from 'react';
import {
  AppBar,
  Box,
  Button,
  CircularProgress,
  Container,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material';

import Filters from './components/Filters.jsx';
import NotificationList from './components/NotificationList.jsx';
import PriorityList from './components/PriorityList.jsx';
import {
  fetchNotifications,
  filterNotifications,
  paginateNotifications,
  sortByPriority,
  sortByRecency,
} from './services/api.js';

function App() {
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activePage, setActivePage] = useState('all');
  const [type, setType] = useState('All');
  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);

  useEffect(() => {
    async function loadNotifications() {
      const data = await fetchNotifications();
      setNotifications(data);
      setIsLoading(false);
    }

    loadNotifications();
  }, []);

  const filteredNotifications = useMemo(() => {
    const baseNotifications =
      activePage === 'priority'
        ? sortByPriority(notifications).slice(0, 10)
        : sortByRecency(notifications);

    return filterNotifications(baseNotifications, type);
  }, [activePage, notifications, type]);

  const pageCount = Math.max(1, Math.ceil(filteredNotifications.length / limit));
  const visibleNotifications = paginateNotifications(
    filteredNotifications,
    page,
    limit
  );

  function handleTypeChange(nextType) {
    setType(nextType);
    setPage(1);
  }

  function handleLimitChange(nextLimit) {
    setLimit(nextLimit);
    setPage(1);
  }

  function handleReset() {
    setType('All');
    setLimit(10);
    setPage(1);
  }

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f6f8fb' }}>
      <AppBar position="static" color="inherit" elevation={0}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Campus Notifications
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button
              variant={activePage === 'all' ? 'contained' : 'outlined'}
              onClick={() => {
                setActivePage('all');
                setPage(1);
              }}
            >
              All
            </Button>
            <Button
              variant={activePage === 'priority' ? 'contained' : 'outlined'}
              onClick={() => {
                setActivePage('priority');
                setPage(1);
              }}
            >
              Priority
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Stack spacing={3}>
          <Box>
            <Typography variant="h5" fontWeight={700}>
              {activePage === 'priority'
                ? 'Priority Inbox'
                : 'Notification List'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Mock API data is used now, with the same structure expected from
              the real backend.
            </Typography>
          </Box>

          <Filters
            type={type}
            limit={limit}
            page={page}
            pageCount={pageCount}
            onTypeChange={handleTypeChange}
            onLimitChange={handleLimitChange}
            onPageChange={setPage}
            onReset={handleReset}
          />

          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress />
            </Box>
          ) : activePage === 'priority' ? (
            <PriorityList notifications={visibleNotifications} />
          ) : (
            <NotificationList notifications={visibleNotifications} />
          )}
        </Stack>
      </Container>
    </Box>
  );
}

export default App;
