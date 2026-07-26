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
  Paper
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import FolderIcon from '@mui/icons-material/Folder';
import { collectionsApi } from '../api/collections';
import type { Collection } from '../api/collections';

export interface CollectionListProps {
  selectedCollectionId?: string | null;
  onSelectCollection?: (id: string | null) => void;
}

export const CollectionList = ({ selectedCollectionId, onSelectCollection }: CollectionListProps) => {
  const { getAccessTokenSilently } = useAuth0();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Dialog state
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');

  const fetchCollections = async () => {
    try {
      const token = await getAccessTokenSilently();
      const data = await collectionsApi.getAll(token);
      setCollections(data);
    } catch (error) {
      console.error('Error fetching collections:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollections();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleOpen = (collection?: Collection) => {
    if (collection) {
      setEditingId(collection.id);
      setName(collection.name);
    } else {
      setEditingId(null);
      setName('');
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setName('');
    setEditingId(null);
  };

  const handleSubmit = async () => {
    if (!name.trim()) return;
    
    try {
      const token = await getAccessTokenSilently();
      if (editingId) {
        await collectionsApi.update(editingId, name, token);
      } else {
        await collectionsApi.create(name, token);
      }
      handleClose();
      fetchCollections();
    } catch (error) {
      console.error('Error saving collection:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this collection?')) return;
    
    try {
      const token = await getAccessTokenSilently();
      await collectionsApi.delete(id, token);
      if (selectedCollectionId === id && onSelectCollection) {
        onSelectCollection('all');
      }
      fetchCollections();
    } catch (error) {
      console.error('Error deleting collection:', error);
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
          My Collections
        </Typography>
        <Button variant="contained" color="primary" onClick={() => handleOpen()}>
          New Collection
        </Button>
      </Box>

      {collections.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="textSecondary">
            You don't have any collections yet. Create one to get started!
          </Typography>
        </Paper>
      ) : (
        <Paper>
          <List>
            <ListItem 
              component="div"
              onClick={() => onSelectCollection && onSelectCollection('all')}
              sx={{ cursor: 'pointer', bgcolor: selectedCollectionId === 'all' ? 'action.selected' : 'inherit' }}
              divider
            >
              <FolderIcon color="action" sx={{ mr: 2 }} />
              <ListItemText primary="All Bookmarks" />
            </ListItem>
            <ListItem 
              component="div"
              onClick={() => onSelectCollection && onSelectCollection('uncategorized')}
              sx={{ cursor: 'pointer', bgcolor: selectedCollectionId === 'uncategorized' ? 'action.selected' : 'inherit' }}
              divider
            >
              <FolderIcon color="action" sx={{ mr: 2 }} />
              <ListItemText primary="Uncategorized" />
            </ListItem>
            {collections.map((collection) => (
              <ListItem
                key={collection.id}
                divider
                component="div"
                onClick={() => onSelectCollection && onSelectCollection(collection.id)}
                sx={{ cursor: 'pointer', bgcolor: selectedCollectionId === collection.id ? 'action.selected' : 'inherit' }}
                secondaryAction={
                  <Box>
                    <IconButton edge="end" aria-label="edit" onClick={(e) => { e.stopPropagation(); handleOpen(collection); }} sx={{ mr: 1 }}>
                      <EditIcon />
                    </IconButton>
                    <IconButton edge="end" aria-label="delete" onClick={(e) => { e.stopPropagation(); handleDelete(collection.id); }}>
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                }
              >
                <FolderIcon color="action" sx={{ mr: 2 }} />
                <ListItemText
                  primary={collection.name}
                  secondary={`Created: ${new Date(collection.createdAt).toLocaleDateString()}`}
                />
              </ListItem>
            ))}
          </List>
        </Paper>
      )}

      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
        <DialogTitle>{editingId ? 'Edit Collection' : 'New Collection'}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Collection Name"
            type="text"
            fullWidth
            variant="outlined"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') handleSubmit();
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained" color="primary" disabled={!name.trim()}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};
