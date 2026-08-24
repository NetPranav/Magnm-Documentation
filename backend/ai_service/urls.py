from django.urls import path
from . import views

urlpatterns = [
    path('generate/', views.GenerateAIView.as_view(), name='generate_ai'),
    path('save/', views.SaveInjectionView.as_view(), name='save_injection'),
    path('load/', views.GetInjectionsView.as_view(), name='load_injections'),
    path('project/save/', views.SaveProjectProgressView.as_view(), name='save_project'),
    path('project/load/', views.GetProjectProgressView.as_view(), name='load_project'),
    path('repo/connect/', views.ConnectRepositoryView.as_view(), name='connect_repo'),
    path('repo/progress/', views.GetRepoProgressView.as_view(), name='get_repo_progress'),
    path('repo/explain/', views.RepoStepExplainView.as_view(), name='explain_repo_step'),
    path('repo/save/', views.SaveRepoProgressView.as_view(), name='save_repo_progress'),
]
