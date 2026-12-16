## Data shared by the states of the experience startup flow.
## Fields are written by the state that owns them and read by the states that follow.
class_name SessionContext
extends RefCounted

## Visitor whose progress is tracked and restored.
var visitor: Visitor
## Connection to the backend; its status is [constant BackendConnection.Status.DISABLED] without a configured URL.
var connection: BackendConnection
## Local persistence of the visitor progress.
var progress_store: ProgressStore
## Version of the running experience.
var experience_version: String
## Progress found in local storage at startup, [code]null[/code] when none exists.
var local_progress: VisitorProgress = null
## Newest progress between the backend and local storage, [code]null[/code] when none exists.
var candidate_progress: VisitorProgress = null
## Where [member candidate_progress] came from: "server", "local" or "none".
var candidate_source: String = "none"
## Progress the visitor starts from; [code]null[/code] starts at the respawn point.
var start_progress: VisitorProgress = null


func _init(
	visitor_value: Visitor,
	connection_value: BackendConnection,
	store_value: ProgressStore,
	version_value: String,
	local_value: VisitorProgress
) -> void:
	visitor = visitor_value
	connection = connection_value
	progress_store = store_value
	experience_version = version_value
	local_progress = local_value
