import { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { useSearchParams } from 'react-router-dom';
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
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import { getBookmarks, createBookmark, deleteBookmark, updateBookmark } from '../api/bookmarks';
import { collectionsApi } from '../api/collections';
import type { Collection } from '../api/collections';

export interface Bookmark {
  id: string;
  title: string;
  url: string;
  ownerId: string;
  collectionId?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export const BookmarkList = () => {
  const [searchParams] = useSearchParams();
  const selectedCollectionId = searchParams.get('collection') || 'all';
  const { getAccessTokenSilently } = useAuth0();
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Dialog state
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [collectionId, setCollectionId] = useState('');
  const [notes, setNotes] = useState('');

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

  const handleOpen = (bookmark?: Bookmark) => {
    if (bookmark) {
      setEditingId(bookmark.id);
      setTitle(bookmark.title);
      setUrl(bookmark.url);
      setNotes(bookmark.notes || '');
      setCollectionId(bookmark.collectionId || '');
    } else {
      setEditingId(null);
      setTitle('');
      setUrl('');
      setNotes('');
      setCollectionId(selectedCollectionId && selectedCollectionId !== 'all' && selectedCollectionId !== 'uncategorized' ? selectedCollectionId : '');
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditingId(null);
    setTitle('');
    setUrl('');
    setNotes('');
    setCollectionId('');
  };

  const handleSubmit = async () => {
    if (!title.trim() || !url.trim()) return;
    
    try {
      const token = await getAccessTokenSilently();
      if (editingId) {
        await updateBookmark(token, editingId, {
          title,
          url,
          notes: notes || null,
          collectionId: collectionId || null
        });
      } else {
        await createBookmark(token, { 
          title, 
          url,
          notes: notes || undefined,
          collectionId: collectionId || undefined
        });
      }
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
        <Button variant="contained" color="secondary" onClick={() => handleOpen()}>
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
                  <>
                    <IconButton edge="end" aria-label="edit" onClick={() => handleOpen(bookmark)} sx={{ mr: 1 }}>
                      <EditIcon />
                    </IconButton>
                    <IconButton edge="end" aria-label="delete" onClick={() => handleDelete(bookmark.id)}>
                      <DeleteIcon />
                    </IconButton>
                  </>
                }
              >
                <BookmarkIcon color="action" sx={{ mr: 2 }} />
                <ListItemText
                  primary={
                    <Link href={bookmark.url} target="_blank" rel="noopener noreferrer" underline="hover">
                      {bookmark.title}
                    </Link>
                  }
                  secondary={
                    <>
                      <Typography component="span" variant="body2" color="text.primary" display="block">
                        {bookmark.url}
                      </Typography>
                      {bookmark.notes && (
                        <Typography component="span" variant="body2" color="text.secondary" display="block">
                          {bookmark.notes}
                        </Typography>
                      )}
                    </>
                  }
                />
              </ListItem>
            ))}
          </List>
        </Paper>
      )}

      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
        <DialogTitle>{editingId ? 'Edit Bookmark' : 'New Bookmark'}</DialogTitle>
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
          <TextField
            margin="dense"
            label="Notes (optional)"
            type="text"
            fullWidth
            multiline
            rows={3}
            variant="outlined"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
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
