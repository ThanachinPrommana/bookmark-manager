# Domain Glossary

This document serves as the ubiquitous language and domain model definition for the Bookmark Manager project.

## Terms

### Uncategorized Bookmark
A bookmark that does not belong to any specific `Collection`. This usually occurs when a bookmark is created without a parent collection, or when its parent collection is deleted. Uncategorized bookmarks are fully accessible in the global bookmarks list and can be explicitly queried.

### Bookmark Note
An optional user-provided text annotation for a `Bookmark`. It is strictly meant for personal context or descriptions regarding why the URL was saved, and does not alter the functional categorization (which is handled by `Collection`).
