
import pytest
from fastapi.testclient import TestClient
from unittest.mock import MagicMock, AsyncMock, patch
from datetime import datetime, timezone
from app.main import app
from app.core.security import get_current_user, AuthorityContext, Role

@pytest.fixture
def client():
    return TestClient(app)

def test_stream_access_allowed(client):
    """Test that a member can access the event stream."""
    
    # Mock Auth
    mock_user = AuthorityContext(user_id="user-1", role=Role.DEVELOPER)
    app.dependency_overrides[get_current_user] = lambda: mock_user
    
    # Mock Supabase to return valid membership
    mock_supabase = MagicMock()
    mock_table = MagicMock()
    mock_table.select.return_value = mock_table
    mock_table.eq.return_value = mock_table
    mock_table.execute.return_value = MagicMock(data=[{"role": "developer"}])
    mock_supabase.table.return_value = mock_table
    
    with patch("app.db.supabase_client.get_supabase_client", return_value=mock_supabase):
        # Mock subscribe_workspace to provide a controlled queue
        with patch("app.api.v1.stream.subscribe_workspace") as mock_subscribe:
            mock_queue = MagicMock()
            
            # Create a dummy event
            mock_event = MagicMock()
            mock_event.event_type = "test.event"
            mock_event.event_id = "evt-1"
            mock_event.payload = {"foo": "bar"}
            mock_event.timestamp = datetime.now(timezone.utc)
            
            import asyncio
            mock_queue.get = AsyncMock(side_effect=[mock_event, asyncio.CancelledError]) 
            mock_subscribe.return_value = ("sub-1", mock_queue)
            
            headers = {
                "X-Aegion-Session": "sess-sec-1",
                "X-Aegion-Intent": "stream.connect"
            }
            
            with client.stream("GET", "/api/v1/events/stream/ws-1", headers=headers) as response:
                assert response.status_code == 200
                # Consume one chunk to ensure generator runs
                for line in response.iter_lines():
                    break

    app.dependency_overrides = {}

def test_stream_access_denied(client):
    """Test that a non-member is denied access."""
    
    # Mock Auth
    mock_user = AuthorityContext(user_id="user-intruder", role=Role.DEVELOPER)
    app.dependency_overrides[get_current_user] = lambda: mock_user
    
    # Mock Supabase to return empty data (not a member)
    mock_supabase = MagicMock()
    mock_table = MagicMock()
    mock_table.select.return_value = mock_table
    mock_table.eq.return_value = mock_table
    mock_table.execute.return_value = MagicMock(data=[])
    mock_supabase.table.return_value = mock_table
    
    with patch("app.db.supabase_client.get_supabase_client", return_value=mock_supabase):
        headers = {
            "X-Aegion-Session": "sess-intruder-1",
            "X-Aegion-Intent": "stream.connect"
        }
        
        response = client.get("/api/v1/events/stream/ws-1", headers=headers)
        assert response.status_code == 403
        assert "Not a member" in response.json()["detail"]
    
    app.dependency_overrides = {}
