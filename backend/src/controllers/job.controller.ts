import { Request, Response } from 'express';
import * as jobService from '../services/job.service';

export async function createJob(req: Request, res: Response): Promise<void> {
  try {
    const { case_name, duration, location_type, location } = req.body;
    const result = await jobService.createJob({
      case_name,
      duration,
      location_type,
      location,
    });
    res.status(201).json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
}

export async function getAllJobs(req: Request, res: Response): Promise<void> {
  try {
    const { id: userId, role } = req.user || {};
    if (!userId || !role) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }
    const result = await jobService.getAllJobs(userId, role);
    res.status(200).json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
}

export async function getJobById(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;
    const result = await jobService.getJobById(id);
    res.status(200).json(result);
  } catch (error: any) {
    res.status(404).json({ message: error.message });
  }
}

export async function assignReporter(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = req.params.id as string;
    const { reporterId } = req.body;
    const result = await jobService.assignReporter(id, reporterId);
    res.status(200).json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
}

export async function assignEditor(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = req.params.id as string;
    const { editorId } = req.body;
    const result = await jobService.assignEditor(id, editorId);
    res.status(200).json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
}

export async function updateStatus(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = req.params.id as string;
    const { status } = req.body;
    const result = await jobService.updateStatus(id, status);
    res.status(200).json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
}
