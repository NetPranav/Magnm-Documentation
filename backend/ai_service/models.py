from django.db import models

class UserInjection(models.Model):
    user_email = models.EmailField(db_index=True)
    topic_slug = models.CharField(max_length=255)
    history = models.JSONField(default=list, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('user_email', 'topic_slug')

class ProjectProgress(models.Model):
    user_email = models.EmailField(unique=True, db_index=True)
    completed_topics = models.JSONField(default=list, blank=True)
    project_codebase = models.JSONField(default=dict, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

class ConnectedRepository(models.Model):
    user_email = models.EmailField(db_index=True)
    repo_url = models.URLField(max_length=500)
    repo_name = models.CharField(max_length=255) # e.g. "NetPranav/kubernetes-experiment"
    description = models.TextField(blank=True, default="")
    default_branch = models.CharField(max_length=64, default="main")
    file_tree = models.JSONField(default=list, blank=True) # Ordered list of files in topological order
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('user_email', 'repo_url')

class RepoLearningProgress(models.Model):
    user_email = models.EmailField(db_index=True)
    repo = models.ForeignKey(ConnectedRepository, on_delete=models.CASCADE, related_name="progress_records")
    current_file_index = models.IntegerField(default=0)
    completed_files = models.JSONField(default=list, blank=True) # List of completed file paths
    file_codebase = models.JSONField(default=dict, blank=True) # Map of filePath -> user code content
    file_checkpoints = models.JSONField(default=dict, blank=True) # Map of filePath -> completed step indexes
    last_accessed = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('user_email', 'repo')
