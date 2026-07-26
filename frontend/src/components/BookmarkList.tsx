import { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import {
  Container,
  Typography,
  Button,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
  Box,
  Paper,
  Link,
  Select,
  MenuItem,
  InputLabel,
  FormControl
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import { getBookmarks, createBookmark, deleteBookmark } from '../api/bookmarks';
import { collectionsApi } from '../api/collections';
import type { Collection } from '../api/collections';

export interface Bookmark {
  id: string;
  title: string;
  url: string;
  ownerId: string;
  collectionId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BookmarkListProps {
  selectedCollectionId?: string | null;
}

export const BookmarkList = ({ selectedCollectionId }: BookmarkListProps) => {
  const { getAccessTokenSilently } = useAuth0();
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Dialog state
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [collectionId, setCollectionId] = useState('');

  const fetchBookmarks = async () => {
    try {
      const token = await getAccessTokenSilently();
      const data = await getBookmarks(token, selectedCollectionId);
      setBookmarks(data);
    } catch (error) {
      console.error('Error fetching bookmarks:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCollections = async () => {
    try {
      const token = await getAccessTokenSilently();
      const data = await collectionsApi.getAll(token);
      setCollections(data);
    } catch (error) {
      console.error('Error fetching collections:', error);
    }
  };

  useEffect(() => {
    fetchCollections();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchBookmarks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCollectionId]);

  const handleOpen = () => {
    setTitle('');
    setUrl('');
    setCollectionId(selectedCollectionId && selectedCollectionId !== 'all' && selectedCollectionId !== 'uncategorized' ? selectedCollectionId : '');
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setTitle('');
    setUrl('');
    setCollectionId('');
  };

  const handleSubmit = async () => {
    if (!title.trim() || !url.trim()) return;
    
    try {
      const token = await getAccessTokenSilently();
      await createBookmark(token, { 
        title, 
        url,
        collectionId: collectionId || undefined
      });
      handleClose();
      fetchBookmarks();
    } catch (error) {
      console.error('Error saving bookmark:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this bookmark?')) return;
    try {
      const token = await getAccessTokenSilently();
      await deleteBookmark(token, id);
      fetchBookmarks();
    } catch (error) {
      console.error('Error deleting bookmark:', error);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          My Bookmarks
        </Typography>
        <Button variant="contained" color="secondary" onClick={handleOpen}>
          Add Bookmark
        </Button>
      </Box>

      {bookmarks.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="textSecondary">
            You don't have any bookmarks yet. Add one to get started!
          </Typography>
        </Paper>
      ) : (
        <Paper>
          <List>
            {bookmarks.map((bookmark) => (
              <ListItem
                key={bookmark.id}
                divider
                secondaryAction={
                  <IconButton edge="end" aria-label="delete" onClick={() => handleDelete(bookmark.id)}>
                    <DeleteIcon />
                  </IconButton>
                }
              >
                <BookmarkIcon color="action" sx={{ mr: 2 }} />
                <ListItemText
                  primary={
                    <Link href={bookmark.url} target="_blank" rel="noopener noreferrer" underline="hover">
                      {bookmark.title}
                    </Link>
                  }
                  secondary={bookmark.url}
                />
              </ListItem>
            ))}
          </List>
        </Paper>
      )}

      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
        <DialogTitle>New Bookmark</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Title"
            type="text"
            fullWidth
            variant="outlined"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <TextField
            margin="dense"
            label="URL"
            type="url"
            fullWidth
            variant="outlined"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <FormControl fullWidth margin="dense" variant="outlined">
            <InputLabel>Collection</InputLabel>
            <Select
              value={collectionId}
              onChange={(e) => setCollectionId(e.target.value as string)}
              label="Collection"
            >
              <MenuItem value="">
                <em>None (Uncategorized)</em>
              </MenuItem>
              {collections.map((c) => (
                <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained" color="primary" disabled={!title.trim() || !url.trim()}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};
