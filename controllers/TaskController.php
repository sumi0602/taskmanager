<?php
namespace app\controllers;

use Yii;
use yii\rest\Controller;
use yii\data\ActiveDataProvider;
use yii\web\NotFoundHttpException;
use yii\web\BadRequestHttpException;
use app\models\Task;

class TaskController extends Controller
{
    public function behaviors()
    {
        $behaviors = parent::behaviors();
        // Always return JSON
        $behaviors['contentNegotiator']['formats']['application/json'] = \yii\web\Response::FORMAT_JSON;
        return $behaviors;
    }

    // GET /tasks
    public function actionIndex()
    {
        $request = Yii::$app->request;
        $status = $request->get('status');
        $priority = $request->get('priority');
        $dueFrom = $request->get('due_date_from');
        $dueTo = $request->get('due_date_to');
        $keyword = $request->get('keyword');
        $sort = $request->get('sort', 'created_at');
        $order = strtoupper($request->get('order', 'DESC')) === 'ASC' ? SORT_ASC : SORT_DESC;
        $page = (int)$request->get('page', 1);
        $perPage = (int)$request->get('perPage', 5);

        $query = Task::find();

        if ($status) $query->andWhere(['status' => $status]);
        if ($priority) $query->andWhere(['priority' => $priority]);
        if ($dueFrom) $query->andWhere(['>=', 'due_date', $dueFrom]);
        if ($dueTo) $query->andWhere(['<=', 'due_date', $dueTo]);
        if ($keyword) $query->andWhere(['like', 'title', $keyword]);

        $totalCount = $query->count();

        // Sorting
        if (in_array($sort, ['created_at', 'due_date', 'priority'])) {
            $query->orderBy([$sort => $order]);
        }

        // Pagination
        $tasks = $query->offset(($page - 1) * $perPage)
            ->limit($perPage)
            ->all();

        return [
            'data' => $tasks,
            'pagination' => [
                'totalItems' => $totalCount,
                'perPage' => $perPage,
                'currentPage' => $page,
                'totalPages' => ceil($totalCount / $perPage),
            ],
        ];
    }

    // GET /tasks/{id}
    public function actionView($id)
    {
        $task = Task::findOne($id);
        if (!$task) {
            throw new NotFoundHttpException('Task not found');
        }
        return $task;
    }

    // POST /tasks
    public function actionCreate()
{
    $data = json_decode(Yii::$app->request->getRawBody(), true); // <-- parse JSON
    $task = new Task();
    $task->load($data, ''); // load attributes without form name
    if ($task->save()) {
        Yii::$app->response->statusCode = 201;
        return $task;
    } else {
        throw new BadRequestHttpException(json_encode($task->errors));
    }
}

    // PUT /tasks/{id}
    public function actionUpdate($id)
    {
        $task = Task::findOne($id);
        if (!$task) {
            throw new NotFoundHttpException('Task not found');
        }

        $data = json_decode(Yii::$app->request->getRawBody(), true);
        $task->load($data, '');
        if ($task->save()) {
            return $task;
        } else {
            throw new BadRequestHttpException(json_encode($task->errors));
        }
    }

    // DELETE /tasks/{id}
    public function actionDelete($id)
    {
        $task = Task::findOne($id);
        if (!$task) {
            throw new NotFoundHttpException('Task not found');
        }
        $task->delete();
        Yii::$app->response->statusCode = 204;
        return ['message' => 'Task deleted'];
    }
}
