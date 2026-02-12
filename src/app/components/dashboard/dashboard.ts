import { Component, OnInit,ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
})
export class DashboardComponent implements OnInit {
  selectedFile: File | null = null;
  documents: any[] = [];
  isUploading: boolean = false;
  filteredDocuments: any[] = [];

  alertMessage: string = '';
  alertType: 'success' | 'error' | 'info' = 'success';
  showAlert: boolean = false;

  userId: string | null = null;
  userName: string = '';
  private baseApiUrl = 'https://dms-backend-4gt7.onrender.com/api';
  userEmail: string = ''; // New field
  showUserMenu: boolean = false; // Toggle state

constructor(private http: HttpClient, private router: Router, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.userId = localStorage.getItem('userId');
    this.userName = localStorage.getItem('userName') || 'User';
    this.userEmail = localStorage.getItem('userEmail') || 'user@example.com';
    if (!this.userId) {
      this.router.navigate(['/login']);
    } else {
      this.fetchDocuments(); // 3. Call it here
    }
  }

  toggleMenu() {
    this.showUserMenu = !this.showUserMenu;
  }

  // Handle File Selection
  onFileSelect(event: any) {
    this.selectedFile = event.target.files[0];
  }

  triggerAlert(message: string, type: 'success' | 'error' | 'info' = 'success') {
    this.alertMessage = message;
    this.alertType = type;
    this.showAlert = true;

    // Automatically hide after 3 seconds
    setTimeout(() => {
      this.showAlert = false;
    }, 3000);
  }

getDownloadUrl(id: string) {
    return `${this.baseApiUrl}/documents/download/${id}`;
  }

  // Handle Upload
  onUpload(title: string, tags: string) {

    if (this.isUploading) return;

    this.isUploading = true;

    if (!this.selectedFile || !title) {
      this.triggerAlert("Please provide a title and select a file", 'error');
      this.isUploading = false;
      return;
    }

    if (!this.userId) {
      this.triggerAlert("Session expired. Please login again.", 'error');
      return;
  }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('tags', tags);
    formData.append('file', this.selectedFile);
    formData.append('userId', this.userId);

    this.http.post('https://dms-backend-4gt7.onrender.com/api/documents/upload', formData).subscribe({
      next: (res) => {
       this.triggerAlert('Document uploaded successfully', 'success');
        this.fetchDocuments(); // Refresh list
        this.isUploading = false;
      },
      error: (err) => {
        console.error(err);
        this.triggerAlert('Upload failed. Please try a smaller file.', 'error');
        this.isUploading = false;
      }
    });
  }

getTotalSize() {
  // Sum up all file sizes from the documents array
  const total = this.documents.reduce((acc, doc) => acc + (doc.size || 0), 0);
  
  // Reuse your existing formatBytes function to make it readable (MB/KB)
  return this.formatBytes(total);
}


  onSearch(event: any) {
  const query = event.target.value.toLowerCase().trim();

  if (!query) {
    this.filteredDocuments = [...this.documents];
    return;
  }

  this.filteredDocuments = this.documents.filter(doc => 
    doc.title.toLowerCase().includes(query) || 
    doc.tags.some((tag: string) => tag.toLowerCase().includes(query))
  );
}

onDelete(id: string) {
  if (confirm("Are you sure you want to delete this document?")) {
    this.http.delete(`https://dms-backend-4gt7.onrender.com/api/documents/${id}`).subscribe({
      next: () => {
        // Refresh the list after successful deletion
        this.fetchDocuments(); 
      },
      error: (err) => this.triggerAlert('Error deleting document', 'error')
    });
  }
}

  // Fetch all documents
  fetchDocuments() {

    console.log("Fetching for User ID:", this.userId);
  // Pass the userId in the URL to match the backend change
  if (!this.userId) return;

  this.http.get<any[]>(`https://dms-backend-4gt7.onrender.com/api/documents/${this.userId}`).subscribe({
        next: (res) => {
          console.log("Documents received:", res);
            this.documents = res;
            this.filteredDocuments = [...res];
            this.cdr.detectChanges();
            console.log("UI Refresh Forced. Docs Length:", this.filteredDocuments.length);
        },
       error: (err) => {
      console.error("Fetch Error:", err);
      this.filteredDocuments = [];
    }
    });
}

onEdit(doc: any) {
  const newTitle = prompt("Enter new title:", doc.title);
  const newTags = prompt("Enter new tags (comma separated):", doc.tags.join(','));

  if (newTitle && newTitle.trim() !== "") {
    const updatedData = {
      title: newTitle,
      tags: newTags ? newTags.split(',') : []
    };

    this.http.put(`https://dms-backend-4gt7.onrender.com/api/documents/${doc._id}`, updatedData).subscribe({
      next: () => {
       this.triggerAlert('Document updated successfully', 'success');
        this.fetchDocuments(); // Refresh the list to show new title/tags
      },
      error: (err) => this.triggerAlert('Update failed', 'error')
    });
  }
}

formatBytes(bytes: number, decimals = 2) {
  if (!bytes) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

  logout() {
    localStorage.removeItem('token');
    this.router.navigate(['/']);
    this.triggerAlert('Logged out successfully', 'info');
  }
}