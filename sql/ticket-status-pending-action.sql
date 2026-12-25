-- Tickets: status 'Pending Action'.

ALTER TABLE tickets DROP CONSTRAINT IF EXISTS tickets_status_check;

ALTER TABLE tickets
  ADD CONSTRAINT tickets_status_check CHECK (
    status IN (

      'Waiting Approval', 'Pending', 'Call', 'Onsite', 'In Progress',
      'Pending Action', 'Solved', 'Overdue', 'Rejected', 'Returned to PTS', 'Cancelled',

      'Warranty', 'Out Of Warranty', 'Waiting PO from Sales', 'Submit RMA',
      'Waiting sparepart', 'Process Repair'
    )
  ) NOT VALID;
